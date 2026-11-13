"use strict";
// Reemplaza el de node-pty: el renderer de Obsidian no admite worker_threads,
// así que el puente entre el pipe de ConPTY y el socket corre en el mismo hilo.
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConoutConnection = void 0;
var net = require("net");
var conout = require("./shared/conout");
var eventEmitter2 = require("./eventEmitter2");

var FLUSH_DATA_INTERVAL = 1000;

function ConoutConnection(conoutPipeName, useConptyDll) {
  var self = this;
  this._conoutPipeName = conoutPipeName;
  this._useConptyDll = useConptyDll;
  this._isDisposed = false;
  this._isReady = false;
  this._onReady = new eventEmitter2.EventEmitter2();
  this._onError = new eventEmitter2.EventEmitter2();
  this._conoutSocket = new net.Socket();
  this._conoutSocket.setEncoding("utf8");
  this._conoutSocket.on("error", function (e) {
    if (!self._isDisposed && !self._isReady) self._onError.fire(e);
  });
  this._conoutSocket.connect(conoutPipeName, function () {
    self._server = net.createServer(function (socket) {
      self._conoutSocket.pipe(socket);
    });
    self._server.on("error", function (e) {
      if (!self._isDisposed && !self._isReady) self._onError.fire(e);
    });
    self._server.listen(conout.getWorkerPipeName(conoutPipeName), function () {
      self._isReady = true;
      self._onReady.fire();
    });
  });
}

Object.defineProperty(ConoutConnection.prototype, "onReady", { get: function () { return this._onReady.event; } });
Object.defineProperty(ConoutConnection.prototype, "onError", { get: function () { return this._onError.event; } });

ConoutConnection.prototype.dispose = function () {
  if (!this._useConptyDll && this._isDisposed) return;
  this._isDisposed = true;
  var self = this;
  if (this._drainTimeout) clearTimeout(this._drainTimeout);
  this._drainTimeout = setTimeout(function () {
    if (self._conoutSocket) self._conoutSocket.destroy();
    if (self._server) self._server.close();
  }, FLUSH_DATA_INTERVAL);
};

ConoutConnection.prototype.connectSocket = function (socket) {
  socket.connect(conout.getWorkerPipeName(this._conoutPipeName));
};

exports.ConoutConnection = ConoutConnection;
