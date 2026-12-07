/**
 * Host API 测试：使用临时目录和假的 workspaceRegistry，不依赖 DSH 运行时。
 * 运行：node --test scripts/test-host.mjs
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { diagAppend, diagnosticsPath } from '../host/diagnostics.js'
import {
  createProject,
  deleteProject,
  ensureWorkspace,
  listProjects,
  listWorkspaces,
  moveProject,
  saveProject,
  readProjectContext,
  exportProject,
  importProject,
  createProjectFromTemplate,
} from '../host/project.js'
import {
  applySessionContext,
  applyWritableRoots,
  isWritableRootsEnabled,
  refreshProjectCache,
  renderSessionContext,
  setWritableRootsEnabled,
} from '../host/context.js'

function createContext(paths) {
  const workspaces = paths.map((path, index) => ({
    id: `ws-${index}`,
    path,
    title: `Workspace ${index}`,
    sessionIds: [],
  }))
  const registry = {
    list: () => workspaces.map((workspace) => ({ ...workspace, sessionIds: [...workspace.sessionIds] })),
    create: async (path, title) => {
      const workspace = {
        id: `ws-${workspaces.length}`,
        path,
        title: typeof title === 'string' && title !== '' ? title : path,
        sessionIds: [],
      }
      workspaces.push(workspace)
      return { ...workspace }
    },
  }
  return {
    workspaces,
    get(service) {
      return service === 'workspaceRegistry' ? registry : undefined
    },
  }
}

async function withDirs(names, run) {
  const root = await mkdtemp(join(tmpdir(), 'dsh-project-test-'))
  const dirs = names.map((name) => join(root, name))
  for (const dir of dirs) await mkdir(dir, { recursive: true })
  try {
    await run(dirs, root)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
}

test('creates, lists and deletes a project', async () => {
  await withDirs(['main'], async ([main]) => {
    const ctx = createContext([main])
    const project = await createProject(ctx, { mainPath: main, name: 'Demo' })
    assert.equal(project.name, 'Demo')
    assert.equal(project.mainPath, main)
    assert.equal(project.revision, 1)
    assert.equal(project.members.length, 1)

    const file = JSON.parse(await readFile(join(main, '.dsh-project.json'), 'utf8'))
    assert.equal(file.version, 1)
    assert.equal(file.mainWorkspacePath, main)
    assert.equal(file.mainWorkspaceId, 'ws-0')
    assert.equal(file.members[0].workspaceId, 'ws-0')

    const listed = await listProjects(ctx)
    assert.equal(listed.projects.length, 1)
    assert.equal(listed.projects[0].name, 'Demo')

    await assert.rejects(
      createProject(ctx, { mainPath: main, name: 'Again' }),
      (error) => error.code === 'project-exists',
    )

    await deleteProject(ctx, { mainPath: main, revision: 1 })
    await assert.rejects(
      deleteProject(ctx, { mainPath: main, revision: 1 }),
      (error) => error.code === 'project-unknown',
    )
  })
})

test('saves members, rejects unregistered workspace and moves the project', async () => {
  await withDirs(['main', 'member', 'outside'], async ([main, member, outside]) => {
    const ctx = createContext([main, member])
    await createProject(ctx, { mainPath: main, name: 'Demo' })

    const saved = await saveProject(ctx, {
      mainPath: main,
      revision: 1,
      name: 'Demo renamed',
      members: [main, member],
    })
    assert.equal(saved.name, 'Demo renamed')
    assert.equal(saved.revision, 2)
    assert.deepEqual(saved.members.map((entry) => entry.path).sort(), [main, member].sort())

    await assert.rejects(
      saveProject(ctx, { mainPath: main, revision: 2, name: 'Bad', members: [main, outside] }),
      (error) => error.code === 'workspace-unknown',
    )

    const moved = await moveProject(ctx, { mainPath: main, revision: 2, newMainPath: member })
    assert.equal(moved?.mainPath, member)
    await assert.rejects(readFile(join(main, '.dsh-project.json'), 'utf8'), (error) => error.code === 'ENOENT')
    assert.equal(JSON.parse(await readFile(join(member, '.dsh-project.json'), 'utf8')).mainWorkspacePath, member)
  })
})

test('rejects stale revisions and serializes concurrent writes', async () => {
  await withDirs(['main', 'member'], async ([main, member]) => {
    const ctx = createContext([main, member])
    const project = await createProject(ctx, { mainPath: main, name: 'Demo' })

    await assert.rejects(
      saveProject(ctx, { mainPath: main, revision: project.revision - 1, name: 'Stale', members: [main] }),
      (error) => error.code === 'project-conflict',
    )

    const results = await Promise.allSettled([
      saveProject(ctx, { mainPath: main, revision: 1, name: 'One', members: [main] }),
      saveProject(ctx, { mainPath: main, revision: 1, name: 'Two', members: [main] }),
    ])
    assert.equal(results.filter((entry) => entry.status === 'fulfilled').length, 1)
    const rejected = results.find((entry) => entry.status === 'rejected')
    assert.equal(rejected.reason.code, 'project-conflict')

    const current = (await listProjects(ctx)).projects[0]
    assert.equal(current.revision, 2)

    await createProject(ctx, { mainPath: member, name: 'Member project' })
    await assert.rejects(
      moveProject(ctx, { mainPath: main, revision: current.revision, newMainPath: member }),
      (error) => error.code === 'project-conflict',
    )
  })
})

test('ensureWorkspace validates and registers directories', async () => {
  await withDirs(['existing', 'new'], async ([existing, fresh]) => {
    const ctx = createContext([existing])
    const found = await ensureWorkspace(ctx, { path: existing })
    assert.equal(found.path, existing)

    const created = await ensureWorkspace(ctx, { path: fresh, title: 'Fresh' })
    assert.equal(created.path, fresh)
    assert.equal(created.title, 'Fresh')
    assert.equal(listWorkspaces(ctx).length, 2)

    await assert.rejects(
      ensureWorkspace(ctx, { path: join(fresh, 'missing') }),
      (error) => error.code === 'not-found',
    )
    await assert.rejects(
      ensureWorkspace(ctx, { path: 'relative/path' }),
      (error) => error.code === 'bad-request',
    )
  })
})

test('keeps project links when workspace directories move', async () => {
  await withDirs(['main', 'member'], async ([main, member], root) => {
    const ctx = createContext([main, member])
    await createProject(ctx, { mainPath: main, name: 'Demo' })
    await saveProject(ctx, {
      mainPath: main,
      revision: 1,
      name: 'Demo',
      members: [main, member],
    })

    const movedMember = join(root, 'member-moved')
    await rename(member, movedMember)
    ctx.workspaces[1].path = movedMember

    let listed = await listProjects(ctx)
    let project = listed.projects[0]
    assert.ok(project.members.some((entry) => entry.path === movedMember))
    assert.ok(project.members.some((entry) => entry.workspaceId === 'ws-1'))

    const movedMain = join(root, 'main-moved')
    await rename(main, movedMain)
    ctx.workspaces[0].path = movedMain

    listed = await listProjects(ctx)
    project = listed.projects[0]
    assert.equal(project.mainPath, movedMain)
    assert.equal(project.mainWorkspaceId, 'ws-0')
    assert.ok(project.members.some((entry) => entry.path === movedMember))
    assert.ok(project.members.some((entry) => entry.path === movedMain))

    const saved = await saveProject(ctx, {
      mainPath: movedMain,
      revision: project.revision,
      name: project.name,
      members: project.members.map((entry) => entry.path),
    })
    assert.equal(saved.revision, project.revision + 1)
  })
})

test('rejects legacy string member entries', async () => {
  await withDirs(['main', 'member'], async ([main, member]) => {
    const ctx = createContext([main, member])
    await writeFile(join(main, '.dsh-project.json'), JSON.stringify({
      version: 1,
      revision: 1,
      name: 'Legacy',
      mainWorkspaceId: 'ws-0',
      mainWorkspacePath: main,
      members: [main, member],
    }), 'utf8')

    const listed = await listProjects(ctx)
    assert.equal(listed.projects.length, 0)
    assert.equal(listed.errors.length, 1)
  })
})

test('rejects unsupported project versions', async () => {
  await withDirs(['main'], async ([main]) => {
    const ctx = createContext([main])
    await writeFile(join(main, '.dsh-project.json'), JSON.stringify({
      version: 99,
      name: 'Future',
      mainWorkspacePath: main,
      members: [main],
    }), 'utf8')
    const listed = await listProjects(ctx)
    assert.equal(listed.projects.length, 0)
    assert.equal(listed.errors.length, 1)
  })
})

test('enforces project name, member and file size limits', async () => {
  await withDirs(['main'], async ([main]) => {
    const ctx = createContext([main])
    await assert.rejects(
      createProject(ctx, { mainPath: main, name: 'x'.repeat(121) }),
      (error) => error.code === 'project-limit',
    )

    await createProject(ctx, { mainPath: main, name: 'Demo' })
    const file = JSON.parse(await readFile(join(main, '.dsh-project.json'), 'utf8'))
    file.members = Array.from({ length: 101 }, (_, index) => ({
      workspaceId: `ws-${index}`,
      path: join(main, `member-${index}`),
    }))
    await writeFile(join(main, '.dsh-project.json'), JSON.stringify(file), 'utf8')
    let listed = await listProjects(ctx)
    assert.equal(listed.projects.length, 0)
    assert.equal(listed.errors.length, 1)

    await writeFile(join(main, '.dsh-project.json'), 'x'.repeat(256 * 1024 + 1), 'utf8')
    listed = await listProjects(ctx)
    assert.equal(listed.projects.length, 0)
    assert.equal(listed.errors.length, 1)
  })
})

test('rotates oversized diagnostics logs', async () => {
  const oldHome = process.env.DSH_HOME
  const root = await mkdtemp(join(tmpdir(), 'dsh-project-diag-'))
  process.env.DSH_HOME = root
  try {
    const file = diagnosticsPath()
    await writeFile(file, 'x'.repeat(1024 * 1024 + 1), 'utf8')
    await diagAppend('test', 'rotated', { ok: true })
    const backup = await readFile(`${file}.1`, 'utf8')
    assert.ok(backup.startsWith('x'))
    const current = await readFile(file, 'utf8')
    assert.match(current, /"kind":"test"/)
  } finally {
    if (oldHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = oldHome
    await rm(root, { recursive: true, force: true })
  }
})

test('writes project context and maintains the instructions block', async () => {
  await withDirs(['main', 'member'], async ([main, member]) => {
    const ctx = createContext([main, member])
    await createProject(ctx, { mainPath: main, name: 'Demo', autoInstructions: true })
    await saveProject(ctx, {
      mainPath: main,
      revision: 1,
      name: 'Demo',
      members: [main, member],
      autoInstructions: true,
    })

    const markdown = await readFile(join(main, '.dsh-project', 'PROJECT.md'), 'utf8')
    assert.match(markdown, /# Demo/)
    assert.ok(markdown.includes(member))

    const instructions = await readFile(join(main, 'AGENTS.local.md'), 'utf8')
    assert.ok(instructions.includes('<!-- dsh-project:start -->'))
    assert.ok(instructions.includes('<!-- dsh-project:end -->'))

    const context = await readProjectContext(ctx, { mainPath: main })
    assert.equal(context.project.name, 'Demo')
    assert.ok(context.markdown.includes(member))
  })
})

test('keeps user content outside the managed instructions block', async () => {
  await withDirs(['main'], async ([main]) => {
    const ctx = createContext([main])
    await writeFile(join(main, 'AGENTS.local.md'), '# Mine\n\nkeep this line\n', 'utf8')
    await createProject(ctx, { mainPath: main, name: 'Demo', autoInstructions: true })
    const instructions = await readFile(join(main, 'AGENTS.local.md'), 'utf8')
    assert.ok(instructions.includes('keep this line'))
    assert.ok(instructions.includes('<!-- dsh-project:start -->'))
  })
})

test('removes context files when the project is deleted', async () => {
  await withDirs(['main'], async ([main]) => {
    const ctx = createContext([main])
    await createProject(ctx, { mainPath: main, name: 'Demo', autoInstructions: true })
    await deleteProject(ctx, { mainPath: main, revision: 1 })
    await assert.rejects(readFile(join(main, '.dsh-project', 'PROJECT.md'), 'utf8'), (error) => error.code === 'ENOENT')
    await assert.rejects(readFile(join(main, 'AGENTS.local.md'), 'utf8'), (error) => error.code === 'ENOENT')
  })
})

test('injects session context only for the project main workspace', async () => {
  await withDirs(['main', 'other'], async ([main, other]) => {
    const contexts = []
    const ctx = {
      get(name) {
        if (name !== 'systemPrompt') return undefined
        return { context: (entry) => { contexts.push(entry); return () => {} } }
      },
      effect(fn) { const dispose = fn(); return typeof dispose === 'function' ? dispose : () => {} },
      logger: { warn() {} },
    }
    applySessionContext(ctx)
    assert.equal(contexts.length, 1, 'session context must register once')

    const source = createContext([main, other])
    const project = await createProject(source, { mainPath: main, name: 'Demo' })
    refreshProjectCache([project])

    const entry = contexts[0]
    const text = entry.text({ agent: { session: { header: { cwd: main } } } })
    assert.ok(text.includes('Demo'), 'main workspace session must receive project context')
    assert.ok(text.includes(main), 'project context must list the main workspace')

    assert.equal(entry.text({ agent: { session: { header: { cwd: other } } } }), '', 'other workspaces get nothing')
    assert.equal(entry.text({ agent: undefined }), '', 'agentless assembly gets nothing')
    assert.equal(entry.interpolate, false, 'project context must not be interpolated')
  })
})

test('omits session context when the project is too large', () => {
  const project = {
    name: 'Demo',
    mainPath: '/repo/main',
    members: Array.from({ length: 100 }, (_, index) => ({ path: `/repo/member-${index}-${'x'.repeat(40)}`, registered: true })),
  }
  const text = renderSessionContext(project)
  assert.ok(text.length === 0 || text.length <= 8192, 'session context must respect its byte budget')
})

test('grants member writable roots only when enabled', async () => {
  await withDirs(['main', 'member'], async ([main, member]) => {
    const grants = []
    const handlers = {}
    const ctx = {
      get(name) {
        if (name !== 'sandboxPolicy') return undefined
        return {
          registerWritableRoot(session, directory) {
            grants.push({ session, directory })
            return () => { grants.push({ session, directory, released: true }) }
          },
        }
      },
      on(name, handler) { handlers[name] = handler },
      effect() {},
      logger: { warn() {} },
    }

    const source = createContext([main, member])
    const project = await createProject(source, { mainPath: main, name: 'Demo' })
    await saveProject(source, { mainPath: main, revision: 1, name: 'Demo', members: [main, member] })
    refreshProjectCache([(await listProjects(source)).projects[0]])

    applyWritableRoots(ctx)
    const session = { header: { cwd: main } }

    setWritableRootsEnabled(false)
    handlers['session/created'](session)
    assert.equal(grants.length, 0, 'disabled must not grant anything')

    setWritableRootsEnabled(true)
    handlers['session/created'](session)
    assert.equal(grants.length, 1, 'enabled grants each member root once')
    assert.equal(grants[0].directory, member)
    assert.equal(grants[0].session, session)

    handlers['session/created'](session)
    assert.equal(grants.length, 1, 'repeat creation must not duplicate grants')

    handlers['session/disposed'](session)
    assert.ok(grants.some((entry) => entry.released === true), 'disposal must release grants')

    setWritableRootsEnabled(false)
    assert.equal(isWritableRootsEnabled(), false)
    assert.ok(project.mainPath === main)
  })
})

test('does not grant roots to non-project sessions', async () => {
  await withDirs(['main', 'member', 'other'], async ([main, member, other]) => {
    const grants = []
    const handlers = {}
    const ctx = {
      get(name) {
        if (name !== 'sandboxPolicy') return undefined
        return { registerWritableRoot: (session, directory) => { grants.push(directory); return () => {} } }
      },
      on(name, handler) { handlers[name] = handler },
      effect() {},
      logger: { warn() {} },
    }
    const source = createContext([main, member, other])
    await createProject(source, { mainPath: main, name: 'Demo' })
    await saveProject(source, { mainPath: main, revision: 1, name: 'Demo', members: [main, member] })
    refreshProjectCache([(await listProjects(source)).projects[0]])

    applyWritableRoots(ctx)
    setWritableRootsEnabled(true)
    handlers['session/created']({ header: { cwd: other } })
    assert.equal(grants.length, 0, 'unrelated workspace must get no grant')
    setWritableRootsEnabled(false)
  })
})

test('exports and re-imports a project', async () => {
  await withDirs(['main', 'member', 'target'], async ([main, member, target]) => {
    const ctx = createContext([main, member, target])
    await createProject(ctx, { mainPath: main, name: 'Demo' })
    await saveProject(ctx, { mainPath: main, revision: 1, name: 'Demo', members: [main, member] })

    const payload = await exportProject(ctx, { mainPath: main })
    assert.equal(payload.format, 'dsh-project')
    assert.equal(payload.formatVersion, 1)
    assert.equal(payload.project.name, 'Demo')
    assert.equal(payload.project.members.length, 2)

    const imported = await importProject(ctx, { payload, mainPath: target, overwrite: true })
    assert.equal(imported.name, 'Demo')
    assert.equal(imported.members.length, 3, 'new main workspace is added to the imported project')
    assert.ok(imported.members.some((member) => member.path === target))
    assert.equal(JSON.parse(await readFile(join(target, '.dsh-project.json'), 'utf8')).version, 1)
  })
})

test('exports and restores project context with the project', async () => {
  await withDirs(['main', 'member'], async ([main, member]) => {
    const ctx = createContext([main, member])
    await createProject(ctx, { mainPath: main, name: 'Demo', autoInstructions: true })
    await saveProject(ctx, { mainPath: main, revision: 1, name: 'Demo', members: [main, member], autoInstructions: true })

    const payload = await exportProject(ctx, { mainPath: main, autoInstructions: true })
    assert.ok(typeof payload.context.projectMap === 'string', 'export must include the project map')
    assert.equal(payload.context.autoInstructions, true)

    await deleteProject(ctx, { mainPath: main, revision: 2 })
    const imported = await importProject(ctx, { payload, mainPath: main, autoInstructions: true })
    assert.equal(imported.name, 'Demo')

    const markdown = await readFile(join(main, '.dsh-project', 'PROJECT.md'), 'utf8')
    assert.ok(markdown.includes('# Demo'))
    const instructions = await readFile(join(main, 'AGENTS.local.md'), 'utf8')
    assert.ok(instructions.includes('<!-- dsh-project:start -->'))
  })
})

test('re-importing into the original main workspace succeeds after delete', async () => {
  await withDirs(['other', 'mine'], async ([other, mine]) => {
    const ctx = createContext([other, mine])
    await createProject(ctx, { mainPath: other, name: 'Other' })
    await createProject(ctx, { mainPath: mine, name: 'Mine' })
    const listed = await listProjects(ctx)
    const mineProject = listed.projects.find((project) => project.name === 'Mine')
    const payload = await exportProject(ctx, { mainPath: mine })
    await deleteProject(ctx, { mainPath: mine, revision: mineProject.revision })

    const imported = await importProject(ctx, { payload, mainPath: payload.project.mainWorkspacePath })
    assert.equal(imported.name, 'Mine')
    assert.equal(imported.mainPath, mine)
  })
})

test('rejects imports whose members are not registered', async () => {
  await withDirs(['main'], async ([main]) => {
    const ctx = createContext([main])
    const payload = {
      format: 'dsh-project',
      formatVersion: 1,
      project: {
        name: 'Elsewhere',
        mainWorkspacePath: '/missing/main',
        members: [{ workspaceId: 'ws-x', path: '/missing/main' }],
      },
    }
    await assert.rejects(
      importProject(ctx, { payload }),
      (error) => error.code === 'import-unresolved',
    )
  })
})

test('rejects invalid export payloads', async () => {
  await withDirs(['main'], async ([main]) => {
    const ctx = createContext([main])
    for (const payload of [null, {}, { format: 'dsh-project' }, { format: 'dsh-project', formatVersion: 99, project: {} }]) {
      await assert.rejects(
        importProject(ctx, { payload }),
        (error) => error.code === 'import-invalid',
      )
    }
  })
})

test('does not overwrite an existing project without consent', async () => {
  await withDirs(['main', 'target'], async ([main, target]) => {
    const ctx = createContext([main, target])
    await createProject(ctx, { mainPath: main, name: 'Source' })
    const payload = await exportProject(ctx, { mainPath: main })
    await createProject(ctx, { mainPath: target, name: 'Existing' })
    await assert.rejects(
      importProject(ctx, { payload, mainPath: target }),
      (error) => error.code === 'project-exists',
    )
  })
})

test('migrates project context when the main workspace changes', async () => {
  await withDirs(['main', 'member'], async ([main, member]) => {
    const ctx = createContext([main, member])
    await createProject(ctx, { mainPath: main, name: 'Demo', autoInstructions: true })
    await saveProject(ctx, {
      mainPath: main,
      revision: 1,
      name: 'Demo',
      members: [main, member],
      autoInstructions: true,
    })

    const moved = await moveProject(ctx, {
      mainPath: main,
      revision: 2,
      newMainPath: member,
      autoInstructions: true,
    })
    assert.equal(moved.mainPath, member)

    const newMarkdown = await readFile(join(member, '.dsh-project', 'PROJECT.md'), 'utf8')
    assert.match(newMarkdown, /# Demo/)
    const newInstructions = await readFile(join(member, 'AGENTS.local.md'), 'utf8')
    assert.ok(newInstructions.includes('<!-- dsh-project:start -->'))

    await assert.rejects(readFile(join(main, '.dsh-project', 'PROJECT.md'), 'utf8'), (error) => error.code === 'ENOENT')
    await assert.rejects(readFile(join(main, 'AGENTS.local.md'), 'utf8'), (error) => error.code === 'ENOENT')
  })
})

test('keeps unrelated user files when migrating context', async () => {
  await withDirs(['main', 'member'], async ([main, member]) => {
    const ctx = createContext([main, member])
    await writeFile(join(main, 'AGENTS.local.md'), '# Mine\n\nkeep this\n', 'utf8')
    await createProject(ctx, { mainPath: main, name: 'Demo', autoInstructions: true })
    await saveProject(ctx, {
      mainPath: main,
      revision: 1,
      name: 'Demo',
      members: [main, member],
      autoInstructions: true,
    })
    await moveProject(ctx, { mainPath: main, revision: 2, newMainPath: member, autoInstructions: true })

    const remaining = await readFile(join(main, 'AGENTS.local.md'), 'utf8')
    assert.ok(remaining.includes('keep this'), 'user content must survive the move')
    assert.ok(!remaining.includes('<!-- dsh-project:start -->'))
  })
})

test('creates a project from another project as a template', async () => {
  await withDirs(['source', 'member', 'target'], async ([source, member, target]) => {
    const ctx = createContext([source, member, target])
    await createProject(ctx, { mainPath: source, name: 'Blueprint' })
    await saveProject(ctx, { mainPath: source, revision: 1, name: 'Blueprint', members: [source, member] })

    const created = await createProjectFromTemplate(ctx, {
      sourcePath: source,
      mainPath: target,
      name: 'Copy',
    })
    assert.equal(created.name, 'Copy')
    assert.equal(created.mainPath, target)
    assert.ok(created.members.some((entry) => entry.path === member))
    assert.ok(created.members.some((entry) => entry.path === target))
    assert.equal(created.revision, 1)

    const sourceFile = JSON.parse(await readFile(join(source, '.dsh-project.json'), 'utf8'))
    assert.equal(sourceFile.name, 'Blueprint', 'template source must stay unchanged')

    await assert.rejects(
      createProjectFromTemplate(ctx, { sourcePath: source, mainPath: target }),
      (error) => error.code === 'project-exists',
    )
  })
})

test('reports invalid project files without failing the whole list', async () => {
  await withDirs(['main'], async ([main]) => {
    const ctx = createContext([main])
    await writeFile(join(main, '.dsh-project.json'), '{broken', 'utf8')
    const listed = await listProjects(ctx)
    assert.equal(listed.projects.length, 0)
    assert.equal(listed.errors.length, 1)
    assert.equal(listed.errors[0].mainPath, main)
  })
})
