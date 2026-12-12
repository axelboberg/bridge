// SPDX-FileCopyrightText: 2022 Sveriges Television AB
//
// SPDX-License-Identifier: MIT

const DIController = require('../../shared/DIController')

require('./SAuth')
require('./STime')
require('./SFiles')
require('./SItems')
require('./SState')
require('./STypes')
require('./SClient')
require('./SEvents')
require('./SLayout')
require('./SServer')
require('./SSystem')
require('./SWindow')
require('./SWidgets')
require('./SSettings')
require('./SCommands')
require('./SMessages')
require('./SShortcuts')
require('./SVariables')

/**
 * This is the base class
 * for the server API (SAPI)
 */
class SAPI {
  constructor (props) {
    this.shortcuts = props.SShortcuts
    this.variables = props.SVariables
    this.commands = props.SCommands
    this.messages = props.SMessages
    this.settings = props.SSettings
    this.widgets = props.SWidgets
    this.events = props.SEvents
    this.client = props.SClient
    this.layout = props.SLayout
    this.server = props.SServer
    this.system = props.SSystem
    this.window = props.SWindow
    this.files = props.SFiles
    this.items = props.SItems
    this.state = props.SState
    this.types = props.STypes
    this.time = props.STime
    this.auth = props.SAuth
  }
}

DIController.main.register('SAPI', SAPI, [
  'SShortcuts',
  'SVariables',
  'SCommands',
  'SMessages',
  'SSettings',
  'SWidgets',
  'SEvents',
  'SClient',
  'SLayout',
  'SServer',
  'SSystem',
  'SWindow',
  'STypes',
  'SFiles',
  'SState',
  'SItems',
  'STime',
  'SAuth'
])
