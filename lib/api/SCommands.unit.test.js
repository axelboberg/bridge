// SPDX-FileCopyrightText: 2025 Axel Boberg
//
// SPDX-License-Identifier: MIT

require('./SCommands')
require('../workspace/Workspace')

const DIController = require('../../shared/DIController')

let commands

beforeAll(() => {
  const workspace = DIController.main.instantiate('Workspace', {
    WorkspaceSockets: {},
    WorkspaceCrypto: {},
    WindowStore: {}
  })

  commands = DIController.main.instantiate('SCommands', {
    Workspace: workspace
  })
})

test('register a non returning command', () => {
  function handler () {}

  expect(commands.hasCommand('non-returning-command')).toEqual(false)
  commands.registerCommand('non-returning-command', handler)
  expect(commands.hasCommand('non-returning-command')).toEqual(true)
})

test('register and execute an async command', async () => {
  function handler () {
    return 'this-is-an-async-response'
  }
  commands.registerAsyncCommand('async-command', handler)

  function transaction (res) {
    expect(res).toEqual('this-is-an-async-response')
  }

  commands.registerCommand('transaction', transaction)
  commands.executeCommand('async-command', 'transaction')
})

test('expose metadata and execute an async command', async () => {
  const metadata = {
    label: 'Async command',
    description: 'Returns its argument',
    args: { type: 'array', minItems: 1, maxItems: 1 },
    exposed: true
  }
  commands.registerAsyncCommand('exposed-async-command', async value => value, metadata)

  expect(commands.listCommands()).toContainEqual({
    id: 'exposed-async-command',
    label: metadata.label,
    description: metadata.description,
    args: metadata.args
  })
  expect(commands.listCommands().map(command => command.id)).not.toContain('async-command')

  const result = await new Promise(resolve => {
    commands.registerCommand('exposed-async-transaction', resolve)
    commands.executeCommand('exposed-async-command', 'exposed-async-transaction', 'result')
  })
  expect(result).toBe('result')
  expect(commands.hasCommand('exposed-async-transaction')).toBe(false)
})

test('return errors from exposed async commands', async () => {
  commands.registerAsyncCommand('failing-exposed-async-command', async () => {
    throw new Error('Command failed')
  }, { exposed: true })

  const result = await new Promise(resolve => {
    commands.registerCommand('failing-exposed-async-transaction', (value, error) => resolve({ value, error }))
    commands.executeCommand('failing-exposed-async-command', 'failing-exposed-async-transaction')
  })
  expect(result.value).toBeUndefined()
  expect(result.error).toEqual(expect.objectContaining({ message: 'Command failed' }))
  expect(commands.hasCommand('failing-exposed-async-transaction')).toBe(false)
})

test('remove command', () => {
  commands.registerCommand('remove-command', () => {}, undefined, '1')
  expect(commands.hasCommand('remove-command')).toBe(true)
  commands.removeCommand('remove-command')
  expect(commands.hasCommand('remove-command')).toBe(false)
})

test('remove all commands by owner', () => {
  commands.registerCommand('owned-command', () => {}, undefined, '1')
  expect(commands.hasCommand('owned-command')).toBe(true)
  commands.removeAllByOwner('1')
  expect(commands.hasCommand('owned-command')).toBe(false)
})
test('list only exposed commands through the command API', async () => {
  commands.registerCommand('listed-command', () => {}, { description: 'Listed', exposed: true })
  commands.registerCommand('hidden-command', () => {}, { description: 'Hidden' })

  const result = await new Promise(resolve => {
    commands.registerCommand('list-commands-transaction', resolve)
    commands.executeCommand('commands.listCommands', 'list-commands-transaction')
  })
  const ids = result.map(command => command.id)
  expect(ids).toContain('listed-command')
  expect(ids).not.toContain('hidden-command')
  expect(ids).not.toContain('non-returning-command')
})

test('check availability of unexposed commands through the command API', async () => {
  commands.registerCommand('private-agent-command', () => {})
  const result = await new Promise(resolve => {
    commands.registerCommand('availability-transaction', resolve)
    commands.executeCommand('commands.hasCommand', 'availability-transaction', 'private-agent-command')
  })
  expect(result).toBe(true)
  expect(commands.listCommands().map(command => command.id)).not.toContain('private-agent-command')
})
