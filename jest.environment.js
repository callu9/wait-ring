// jsdom 에 없는 fetch·스트림 전역을 Node 것으로 채운다. MSW 가 화면의 fetch 를 가로채려면 필요하다.
// jsdom 이 이미 가진 전역은 건드리지 않는다.
const { TestEnvironment } = require("jest-environment-jsdom");

const NODE_GLOBALS = [
  "fetch",
  "Request",
  "Response",
  "Headers",
  "ReadableStream",
  "WritableStream",
  "TransformStream",
  "TextEncoder",
  "TextDecoder",
  "TextEncoderStream",
  "TextDecoderStream",
  "BroadcastChannel",
  "structuredClone",
];

module.exports = class JsdomWithFetch extends TestEnvironment {
  constructor(...args) {
    super(...args);
    for (const name of NODE_GLOBALS) {
      if (this.global[name] === undefined) this.global[name] = globalThis[name];
    }
  }
};
