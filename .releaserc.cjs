// semantic-release 25 的 commit-analyzer / release-notes-generator 用的是 conventional-changelog v8 的加载器，
// 它会把 preset 当函数调用；而 `conventional-changelog-gitmoji-config` 还是老格式（默认导出一个对象），
// 于是抛 `TypeError: ((intermediate value) || (intermediate value)) is not a function`。
// 这里把它的 parserOpts 内联进插件参数、去掉 config 字段，其余仍沿用 @lobehub/lint 的共享配置。
let base;
try {
  base = require('@lobehub/lint').semanticRelease;
} catch {
  base = undefined;
}
if (!base) base = require('@lobehub/lint/release');
if (base.default) base = base.default;

const legacy = require('conventional-changelog-gitmoji-config');
const gitmoji = legacy.default || legacy;

const PLUGINS_WITH_PRESET = new Set([
  '@semantic-release/commit-analyzer',
  '@semantic-release/release-notes-generator',
]);

module.exports = {
  ...base,
  plugins: (base.plugins || []).map((plugin) => {
    if (!Array.isArray(plugin)) return plugin;
    const [name, options = {}] = plugin;
    if (!PLUGINS_WITH_PRESET.has(name)) return plugin;
    const { config, ...rest } = options;
    return [name, { ...rest, parserOpts: gitmoji.parserOpts }];
  }),
};
