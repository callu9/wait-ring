const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

// msw 가 실행 중에 불러오는 ESM 전용 패키지. Jest(CommonJS)가 읽을 수 있게 변환 대상에 넣는다.
const ESM_ONLY = ["rettime", "until-async", "@open-draft/deferred-promise"];

const jestConfig = createJestConfig({
  testEnvironment: "<rootDir>/jest.environment.js",
  // jsdom 의 기본값("browser")이면 msw/node 가 브라우저용 빈 모듈로 풀린다.
  testEnvironmentOptions: { customExportConditions: [""] },
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
});

module.exports = async () => {
  const config = await jestConfig();
  // next/jest 는 node_modules 를 변환하지 않고, 첫 패턴의 (?!(...)) 에 든 패키지만 예외로 둔다.
  const [nodeModules, ...rest] = config.transformIgnorePatterns;
  if (!nodeModules.includes("(?!(")) {
    throw new Error("next/jest 의 transformIgnorePatterns 모양이 바뀌었어요. ESM_ONLY 를 넣는 자리를 다시 맞춰 주세요.");
  }
  return { ...config, transformIgnorePatterns: [nodeModules.replace("(?!(", `(?!(${ESM_ONLY.join("|")}|`), ...rest] };
};
