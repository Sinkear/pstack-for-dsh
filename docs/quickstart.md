# DSH 快速上手

这份引导讲 `pstack-for-dsh` 在 DeepSeek Harness（DSH）里的用法：怎么装、怎么确认加载、
怎么用提示词栏，以及怎么把一条目标跑成可核验的证据。仓库里有两套技能：

- **pstack** 56 个（`skills/pstack/`）：`/poteto-mode`、22 本 playbook、24 条原则和工作流技能。
- **Matt Pocock** 27 个（`skills/matt/`）：`grill-me`、`to-spec`、`to-tickets`、`implement`、
  `matt-tdd`、`code-review`、`diagnosing-bugs`、`codebase-design`、`retro`、`handoff` 等。
  只收上游 `engineering/` 与 `productivity/` 两个已提升目录；`tdd`、`teach` 与现有技能重名，
  在这个包里改叫 `matt-tdd`、`matt-teach`。

上游方法论见 [pstack guide](./guide/README.md)（十篇）和
[Matt 上游 README](./upstream-matt-README.md)。两者在 DSH 里的工具映射见
[DSH adapter](./harness/dsh.md)。

## 一、安装

两种方式任选其一：

- **npm**：DSH 里打开 **Plugins → Add plugin**，填 `pstack-for-dsh`，确认安装，等
  `application: applied`。
- **本地 checkout**：同一入口选这个包所在目录（或 tarball）安装。

> 旧版升级：0.4.0 保留 npm 包名 `pstack-for-dsh`，已安装的用户会原地收到更新，不需要卸载重装。
> 若新技能或按钮未出现，刷新页面；仍无则重启一次 `dsh web`。

装完**刷新页面**。首次装进正在运行的 Host 时，如果按钮没出现，重启一次 `dsh web` 再打开。

![安装与加载链路](./images/dsh-install-flow.svg)

装的是两半：Host 侧用两个 `@deepseek-ai/dsh-skill-filesystem` provider 注册 83 个技能
（provider 名 `pstack-for-dsh-pstack` 和 `pstack-for-dsh-matt`），并注册
`pstack_subagent` 工具；Client 侧把 `Prompt` 按钮挂在输入框工具条
（`conversation.composer.dock`，欢迎页用 `conversation.input.right` 兜底）。

调用策略保持上游原样：

- pstack 技能全部带 `disable-model-invocation: true`，模型不会自己调用，靠 `/技能名` 或用户
  明确点名。
- Matt 技能按上游 frontmatter：`matt-tdd`、`code-review`、`diagnosing-bugs` 等默认技能模型
  可以调用；`grill-me`、`to-spec`、`to-tickets`、`implement`、`ask-matt`、`retro`、`handoff`
  等仍是用户手动 `/技能名` 触发。

## 二、确认加载成功

三个检查点，任一失败就照最后一节排错：

1. 输入框里打 `/`，目录中应同时出现 pstack 的 `poteto-mode`、`how`、`why`、`interrogate`、
   `swarm`，以及 Matt 的 `matt-tdd`、`code-review`、`grill-me`、`to-spec` 等。
2. 输入框工具条出现 `Prompt` 小按钮，点开有 7 个类别、28 条中文提示词
   （新会话欢迎页也有）。
3. 让模型调用一次 `matt-tdd` 或 `code-review`，能正常加载（pstack 技能被 `/` 触发则正常）。

## 三、用提示词栏

点 `Prompt` 按钮 → 选类别 → 选中一条 → **插入**。提示词会追加到当前草稿，**不会自动发送**；
先把 `<…>` 占位符换成你的真实目标再发。

- **搜索**：按标题或正文过滤，跨内置和「我的」。
- **我的**：保存你自己的提示词，支持新建、编辑、删除、导入/导出 JSON。
  存在浏览器本地（`localStorage`），不上传；换设备用导出/导入迁移。旧版同一存储键下的
  提示词在升级后继续保留。
- **画图**：涉及架构、流程、依赖图的提示词已经写明走 `/archify`，例如「先画结构」
  「多阶段计划」。没有装 archify 时，图那一步会失败，其余步骤不受影响。
- **Matt 工程技能**：这一类有 7 条，按「盘问 → 规格 → 工单 → 实现 → 复盘/交接」串起来，
  也可以单独用一条。

## 四、跑一条完整任务

![从提示词到证据](./images/dsh-prompt-flow.svg)

### 路线 A：pstack 主路径

把目标交给 `/poteto-mode`，而不是逐个点技能：

```text
/poteto-mode 导出在重试落到中途时会写重复行。先复现，再修，再验证。
```

它会：

1. 按目标挑一本 playbook，把步骤抄进 todo；
2. 需要时派子代理（`pstack_subagent` 或 `subagent`，worker 提示见 `agents/poteto-agent.md`）；
3. 每一步带回证据：`file:line`、复现命令、测试输出；
4. 涉及结构时调 `/archify` 出图，而不是口头描述。

判断“完成”的标准写在提示词里：**完成标准 / 证据 / 已知状态 / 约束**。这四行就是 pstack
要求的证据契约。

### 路线 B：Matt 的工程技能路径

一个特性从想法到落地，按需走这条链：

```text
/grill-me 我想给导出加断点续跑，但还没想清状态放哪。一次只问我一个问题。
/to-spec 把刚才的决定写成规格。
/to-tickets 把规格拆成可并行领取的工单。
/implement <规格文件>。按规格实现，用测试先行推进，完成后跑门禁并汇报证据。
```

小改动不必走全套：`/matt-tdd` 直接测试先行；`/code-review` 审当前差异；
`/diagnosing-bugs` 查难复现的 bug；`/retro` 把这次会话的摩擦落成技能或 `AGENTS.md` 的改动。
Matt 的技能内部会互相调用：`implement` 会调 `matt-tdd` 和 `code-review`，这些默认技能在
DSH 里可以通过 `skill` 工具加载。

## 五、排错

| 现象 | 先查 | 处理 |
| --- | --- | --- |
| `/` 里没有技能 | Plugins 里包是否 applied | 重新安装；确认 profile 里登记的 bundle 是 `pstack-for-dsh` |
| 只有 pstack、没有 Matt（或反之） | 两个 bundled skill provider 是否都加载 | 查 `pstack-for-dsh-pstack` 与 `pstack-for-dsh-matt` 两个 provider 的加载日志 |
| 技能在、按钮不在 | `client.js` 是否被加载 | 硬刷新；仍无则重启 `dsh web`（Client 模块在启动时进模块图） |
| 按钮在、点开空白 | 浏览器 Console 报错 | 把报错发到仓库 issue；先确认 `assets/prompts.json` 能被 `node scripts/build-client.mjs` 重建 |
| `/archify` 不可用 | 该技能是否装了 | 装 archify，或手动让代理用文字描述结构 |
| Matt 技能里说“读 CLAUDE.md” | 仓库里是不是只有 `AGENTS.md` | DSH 两个都会读；按技能里的取舍规则编辑已经存在的那个，别同时新建两份 |

包本身不改 DSH 的会话、工具或权限模型：它只加两个技能 provider、一个
`pstack_subagent` 工具和一个输入框 dock。