# DSH 快速上手

这份引导只讲 pstack-for-dsh 在 DeepSeek Harness（DSH）里的用法：怎么装、怎么确认加载、
怎么用提示词栏，以及怎么把一条目标跑成可核验的证据。上游 pstack 的方法论见
[The pstack guide](./guide/README.md)（十篇，按顺序读一遍即可）。

## 一、安装

两种方式任选其一：

- **npm**：DSH 里打开 **Plugins → Add plugin**，填 `pstack-for-dsh`，确认安装，等
  `application: applied`。
- **本地 checkout**：同一入口选这个包所在目录（或 tarball）安装。

装完**刷新页面**。首次装进正在运行的 Host 时，如果按钮没出现，重启一次 `dsh web` 再打开。

![安装与加载链路](./images/dsh-install-flow.svg)

装的是两半：Host 侧注册 55 个技能（`/` 目录里能看到 `poteto-mode`、`how`、`refactor` 等），
Client 侧把 `pstack` 按钮挂在输入框工具条（`conversation.composer.dock`，欢迎页用 `conversation.input.right` 兜底）。技能不标 `disable-model-invocation` 之外的自动调用，
和上游策略一致。

## 二、确认加载成功

两个检查点，任一失败就照最后一节排错：

1. 输入框里打 `/`，目录中应有 `poteto-mode`、`how`、`why`、`interrogate`、`swarm` 等技能。
2. 输入框工具条出现 `pstack` 小按钮，点开有 6 个类别、21 条中文提示词（新会话欢迎页也有）。

## 三、用提示词栏

点 `pstack` 按钮 → 选类别 → 选中一条 → **插入**。提示词会追加到当前草稿，**不会自动发送**；
先把 `<…>` 占位符换成你的真实目标再发。

- **搜索**：按标题或正文过滤，跨内置和「我的」。
- **我的**：保存你自己的提示词，支持新建、编辑、删除、导入/导出 JSON。
  存在浏览器本地（`localStorage`），不上传；换设备用导出/导入迁移。
- **画图**：涉及架构、流程、依赖图的提示词已经写明走 `/archify`，例如「先画结构」
  「多阶段计划」。没有装 archify 时，图那一步会失败，其余步骤不受影响。

## 四、跑一条完整任务

![从提示词到证据](./images/dsh-prompt-flow.svg)

推荐的主路径是把目标交给 `/poteto-mode`，而不是逐个点技能：

```text
/poteto-mode 导出在重试落到中途时会写重复行。先复现，再修，再验证。
```

它会：

1. 按目标挑一本 playbook，把步骤抄进 todo；
2. 需要时派子代理（`agents/poteto-agent.md`）；
3. 每一步带回证据：`file:line`、复现命令、测试输出；
4. 涉及结构时调 `/archify` 出图，而不是口头描述。

判断“完成”的标准写在提示词里：**完成标准 / 证据 / 已知状态 / 约束**。这四行就是 pstack
要求的证据契约。

## 五、排错

| 现象 | 先查 | 处理 |
| --- | --- | --- |
| `/` 里没有 pstack 技能 | Plugins 里包是否 applied | 重新安装；确认 profile 的 `dsh.profile.bundles` 含 `pstack-for-dsh` |
| 技能在、按钮不在 | `client.js` 是否被加载 | 硬刷新；仍无则重启 `dsh web`（Client 模块在启动时进模块图） |
| 按钮在、点开空白 | 浏览器 Console 报错 | 把报错发到仓库 issue；先确认 `assets/prompts.json` 能被 `node scripts/build-client.mjs` 重建 |
| `/archify` 不可用 | 该技能是否装了 | 装 archify，或手动让代理用文字描述结构 |

包本身不改 DSH 的会话、工具或权限模型：它只加一个技能 provider 和一个输入框 dock。