# 更新记录

## 2026-10-22 · 建立功能变更日志机制

- 变更：新增项目级 Codex hooks，在回合开始时保存文件内容基线，结束前检查是否追加完整变更日志；漏写时要求继续补写。新增 AGENTS.md 持久协作规则，后续功能和开发流程变更统一追加到 logs/CHANGELOG.md，保留已有历史记录。
- 影响文件：AGENTS.md、.codex/hooks.json、.codex/hooks/、.codex/README.md、tests/changelog-hooks.test.cjs、logs/CHANGELOG.md。
- 验证：`node --test tests/changelog-hooks.test.cjs` 的 12 项测试全部通过，覆盖缺日志阻止结束、追加后放行、继续/恢复保留基线、纯文档、文件新增/删除、历史日志保护、会话隔离及实际 stdin JSON 调用；hooks JSON、三处命令路径和本地文档链接检查通过。未运行应用全套回归，本次只调整协作机制且未安装应用开发依赖。首次自动执行仍需通过 `/hooks` 审阅并信任。

## 2026-10-22 · 建立项目 rules 和 skills

- 变更：建立源码维护、编辑器行为、验证、发布四类规则，并通过 AGENTS.md 按任务接入；在官方项目级发现目录 .agents/skills/ 建立功能维护、回归验证、离线打包三个技能，保留默认自动选择并提供中文界面元数据。扩展日志 hook 的监控范围，规则、技能正文和技能元数据变化同样要求追加日志。
- 影响文件：AGENTS.md、.codex/README.md、.codex/rules/、.agents/skills/、.codex/hooks/changelog.cjs、.codex/hooks/README.md、tests/changelog-hooks.test.cjs、logs/CHANGELOG.md。
- 验证：`node --test tests/changelog-hooks.test.cjs` 的 15 项测试全部通过，新增规则/技能正文/元数据的修改及删除检查。三个技能均通过 skill-creator 的 `quick_validate.py`；10 份 Markdown 的 26 个本地链接、技能目录名称、界面元数据和默认自动调用设置检查通过。校验器所需 PyYAML 6.0.3 安装于系统临时目录，未改项目依赖。未运行应用全套回归，本次未改动网页或桌面应用功能。

## 2026-10-22 · 整理项目 Codex 工作区

- 变更：保留现有 .codex/skills/ 布局，将 README 整理为导航与加载约定，原有架构、命令和快照说明完整移至 project-context.md；统一 AGENTS.md 和三个技能的路径，明确按任务读取技能，避免将指引加载误写为已确认的客户端自动发现。修正日志 hook 及回归用例的技能监控目录，并清理失效的 .agents/ 引用。
- 影响文件：AGENTS.md、.codex/README.md、.codex/project-context.md、.codex/rules/release.md、.codex/skills/、.codex/hooks/changelog.cjs、.codex/hooks/README.md、tests/changelog-hooks.test.cjs、logs/CHANGELOG.md。
- 验证：`node --test tests/changelog-hooks.test.cjs` 的 15 项测试全部通过，覆盖当前 .codex/skills/ 正文及元数据的修改/删除检查；11 份 Markdown 的 35 个本地链接、三处 hook 命令及项目上下文正文保留检查通过。三个技能均通过 skill-creator 的 `quick_validate.py`；沙箱内 PyYAML 导入不完整，经允许后在沙箱外复用已有临时依赖完成只读校验。未运行应用全套回归，本次仅整理协作配置，未改网页或桌面功能。

## 2026-10-22 · 项目更名为 Level Design Toolkits／关卡设计工具箱

- 变更：英文项目名称统一为 Level Design Toolkits，中文名称统一为关卡设计工具箱；同步网页标题与品牌、JSON 工程下载文件名、工程校验提示、桌面应用名称与关于窗口、npm 包名与锁文件、教程、说明和许可文件、项目上下文及技能显示名称。Windows 封装与发布配置使用新的目录和文件名称（LevelDesignToolkits）。保留旧工程格式、桌面应用标识和暂存键，桌面默认数据目录继续使用原有目录，并为首次启动创建目录，保留自定义测试配置路径的优先级。
- 影响文件：src/editor.html、src/app.js、src/model.js、desktop/main.cjs、desktop/package.json、package.json、package-lock.json、tools/build.mjs、tools/build-manual.py、tools/package-desktop.mjs、tools/package-portable.mjs、tools/package-release.py、dist/、README.md、LICENSE、THIRD_PARTY_NOTICES.md、docs/使用说明.md、docs/使用说明.html、docs/GitHub发布指南.md、tests/desktop-smoke.cjs、tests/browser-world-published*.js、.codex/README.md、.codex/project-context.md、.codex/skills/。
- 验证：安装锁文件中的依赖（`npm ci --ignore-scripts --no-audit --no-fund`），`npm run build` 通过；使用工作区 Python 运行 `tools/build-manual.py`，重新生成两份教程。`npm test` 的 12 组应用回归全部通过；`node --test tests/changelog-hooks.test.cjs` 的 15 项测试全部通过。Node.js/jsdom 临时专项检查通过，覆盖包名及锁文件一致性、构建页面标题和中英文品牌、JSON 下载名称、旧暂存工程恢复、桌面默认/自定义配置路径与首次创建目录、教程标题及正式种子为空。桌面主进程和两份 JavaScript 封装脚本的 `node --check`、两份 Python 脚本的 AST 语法检查通过；旧名称扫描仅保留用于兼容的桌面数据目录和暂存键。未运行真实浏览器操作、Windows 封装及桌面启动，本次主要调整名称与元信息，未生成 Windows 程序。

## 2026-10-22 · 修复立体图无法编辑组件属性

- 变更：立体图中选中未锁定的实体或空洞后，右侧名称、颜色、厚度、透明度、所属楼层及楼梯参数等属性可以直接编辑；沿用共享模型、几何校验和撤销重做，修改同步到平面图、立面图及 JSON 工程。保留立体图旋转、大小、顶点及原有组件操作按钮限制，锁定组件或宿主仍禁用属性编辑；补齐楼梯 flight 字段的锁定校验。同步内置帮助和离线使用说明。
- 影响文件：src/app.js、src/help/content.json、tests/verify-world-move.cjs、tests/browser-solid-properties.cjs、dist/index.html、dist/build-report.json、docs/使用说明.md、docs/使用说明.html；浏览器证据位于 qa/solid-properties/solid-properties.png。
- 验证：新增回归在修复前以“#prop-name is editable in solid view”断言失败，确认覆盖本次缺陷；修复后 `npm run build`、`npm test` 的 12 组应用回归全部通过。`node tests/verify-world-move.cjs` 专项再次通过，覆盖六类实体属性、连续输入合并撤销、重做、三视图同步、JSON 往返、锁定/解除锁定、非法参数回滚、编组数值移动和宿主/空洞楼层关联。使用工作区 Python 执行 `tools/build-manual.py` 成功；Node.js 专项检查确认正式种子为空且内置与两份外部教程包含同一属性说明。`node tests/browser-solid-properties.cjs` 在 Chrome 中通过真实文本/数值/颜色输入、焦点保留、撤销重做、视图切换、锁定、楼梯字段和下拉选择、JSON 重载检查，无页面异常，并保存截图供复核；首次沙箱启动 Chrome 被 EPERM 拦截，经允许后运行通过。未运行 Windows 封装与桌面启动，本次交付更新后的离线网页，未生成桌面程序。

## 2026-10-22 · 以 endfield-ui 重构前端编辑界面

- 变更：将顶部命令栏、工程/楼层/工具侧栏、当前图稿与真实组件/事件数量、属性和曲线面板、空工程入口、菜单及新建/帮助/导出弹窗统一为纸白与墨色界面，使用酸黄标记当前工具、切角按钮、细线分区和中英双层标题。移除原有叠加的蓝色、圆角、模糊、渐变与柔和阴影样式；图稿内部的字体、颜色和几何保持原有语义。
- 变更：新增浅色/深色主题切换与独立偏好存储，不写入工程 JSON 或撤销历史；900px 及以下使用图稿与工具、编辑画布、属性与设置三个面板入口，默认收起编辑选项，选择工具后返回画布；隐藏面板退出键盘焦点，键盘切换面板时提交文字编辑。补齐触屏点击区域、横屏画布空间、当前项无障碍状态及减少动态效果支持。
- 变更：本地加入 Saira 可变字体与 OFL 许可，构建时一并嵌入单文件网页并仅允许 data 字体；同步内置帮助、两份外部说明及项目上下文。修正 Windows 封装页面的暂存键注入，使新增的根标签设计属性与旧桌面固定暂存键同时保留。
- 影响文件：src/editor.html、src/editor.css、src/ui-shell.js、src/app.js、src/fonts/、src/help/content.json、tools/build.mjs、tools/package-desktop.mjs、THIRD_PARTY_NOTICES.md、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、tests/browser-ui-shell.cjs、dist/index.html、dist/build-report.json；截图、实际下载文件与设计说明位于 qa/endfield-ui/。
- 验证：`npm run build` 通过；`npm test` 的 12 组应用回归通过。`node tests/browser-solid-properties.cjs` 在 Chrome 中通过实际属性输入、焦点、撤销重做、三视图、锁定及 JSON 重载检查。`node tests/browser-ui-shell.cjs` 在 Chrome 中通过浅/深色 360、390、430、768、1024、1440px 布局、空间/曲线图、主题持久化且工程/历史不变、离线字体与 CSP、无横向溢出、窄屏绘制与一次撤销、键盘焦点与面板切换提交文字、帮助与导出窗口、实际 SVG/PNG 下载及 PNG 签名和尺寸、减少动态效果、触屏点击区域和选项展开、844×390 横屏画布检查，无页面/CSP 异常或在线资源请求；Chrome 启动遭沙箱 EPERM 限制后，经允许在沙箱外完成检查。使用工作区 Python 执行 `tools/build-manual.py` 成功。`node .build/check-ui-integration.cjs` 只读执行真实封装页面注入表达式，通过固定暂存键、根标签属性、空工程种子、字体/许可嵌入、占位符清理和说明同步检查；`node --check src/ui-shell.js`、`node --check tests/browser-ui-shell.cjs`、`node --check tools/build.mjs`、`node --check tools/package-desktop.mjs` 通过。未运行 Windows 封装、桌面程序启动或手机真机检查，本次交付离线网页与源码改动，移动端验证使用 Chrome 触屏模拟。

## 2026-10-22 · 精简界面、补齐图稿管理并放大至 110%

- 变更：移除空工程入口的修饰性标题、说明段落和重复状态文案，改用直接的新建入口；重画空间图入口为两个墙面与一个地面的清晰结构图。进一步统一纸白/墨黑分区、粗体中文与宽体英文、酸黄当前工具、标准切角和细线层级，保留浅色/深色主题。
- 变更：“工程图稿”内直接提供新增与改名，保留复制/删除。改名弹窗预填并选中当前名称，支持中文、去除首尾空白、空名称校验、Enter 保存、Esc/取消放弃与输入法组合输入保护；一次改名对应一次撤销记录，重复保存相同名称不新增历史，JSON 和自动暂存保留名称，曲线图内标题及图稿几何保持独立。
- 变更：使用统一根字号与 rem 将界面字体、控件和间距扩大到原来的约 110%，不通过整页缩放修改画布命中；窄屏面板断点同步调整为 990px，并压紧横屏工具栏以保留绘图空间。同步内置帮助、两份外部教程和项目上下文。
- 影响文件：src/editor.html、src/editor.css、src/ui-shell.js、src/app.js、src/help/content.json、tests/browser-ui-shell.cjs、tests/browser-document-management.cjs、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、dist/index.html、dist/build-report.json、qa/endfield-ui/README.md；本轮截图、尺寸报告、图稿管理报告与实际 JSON 文件位于 qa/ui-refine/，完整浏览器布局和实际 PNG/SVG 文件位于 qa/endfield-ui/。
- 验证：`npm run build` 通过；`npm test` 的 12 组应用回归全部通过。`node tests/browser-ui-shell.cjs` 在 Chrome 中通过浅/深色 360、390、430、768、990、991、1024、1440px 布局与断点、空间/曲线/小楼工程、实际窄屏绘制与撤销、主题隔离和持久化、字体/CSP/离线、面板焦点、帮助、PNG/SVG 实际下载与 PNG 尺寸、减少动态效果及触屏横屏检查；首轮发现放大后横屏创建画布仅 95px，压紧布局后通过。`node tests/browser-document-management.cjs` 通过新增、改名预填/焦点、中文与首尾空白、空白拒绝、输入法 Enter、取消/Esc、一次撤销重做、无变化保存、几何/曲线标题隔离、真实 JSON 下载与文件选择导入、360px 管理及自动恢复；首次专项驱动未触发“打开工程”入口导致导入等待超时，修正文件选择驱动后通过。`node tests/browser-solid-properties.cjs` 通过真实属性输入、焦点、撤销重做、三视图、锁定及 JSON 重载。
- 验证：使用工作区 Python 运行 `tools/build-manual.py` 成功；`node .build/check-ui-integration.cjs` 通过桌面页面固定暂存键与根标签属性、空种子、嵌入字体/许可、占位符及教程同步检查。`node .build/inspect-ui-refine.cjs` 在修改前后真实构建页面上测得正文 13→14.3px、标题 20→22px、侧栏 248→272.8px，确认约 110%；844×390 触屏模拟下创建画布高 121px，宽切角按钮文字留白检查通过，并复核深浅/手机截图。`node --check src/ui-shell.js`、`node --check tests/browser-document-management.cjs` 通过。未运行 Windows 封装、桌面程序启动和手机真机检查，本次交付离线网页；移动端为 Chrome 触屏模拟。

## 2026-10-22 · 立体图 W/E/R 操作与角点调尺寸

- 变更：立体图中 W 沿用世界三轴/平面移动与 Alt 拖动复制；E 为平面、墙壁、楼梯、爬梯和旋转楼梯显示 X/Y/Z 旋转环，绕世界轴进行刚体旋转，支持编组、多选和整层，空洞随宿主旋转。Shift 按 15° 调整，Ctrl 暂停角度吸附。修正倾斜后的楼梯再次从其他视图旋转时被压平的问题。
- 变更：R 为单个实体显示八个本地包围框角点，拖动改变长宽高并固定对角点；点击角点后，可拖旁边的本地 X/Y/Z 手柄只调整一个尺寸。直接拖角点使用当前视角投影最清晰的两个本地轴；网格按 10 单位调整，Ctrl 暂停。尺寸保持正值，旋转楼梯及圆弧径向尺寸联动以保留形状。多实体或整层需在组件列表选单件后调尺寸；文字与标记保留自身字号/半径属性。空洞跟随宿主调整，选中的编组文字保留字号并跟随位置。一次拖动对应一次撤销；Esc、指针取消、切换工具或视图可取消尚未提交的操作。
- 变更：路线快捷键由 R 改为 L，R 统一进入大小工具，S 保留为兼容别名；同步工具栏顺序、按键标记、提示、内置帮助、两份外部说明及项目上下文。新增旋转/尺寸片段接入原脚本拼装，复用共享模型和原工程格式，导出排除编辑手柄。
- 影响文件：src/world-transform.js、src/app.js、src/geometry.js、src/keyboard.js、src/editor.html、src/editor.css、src/usage-help.js、src/help/content.json、tools/build.mjs、package.json、tests/verify-solid-transform.cjs、tests/verify-world-move.cjs、tests/browser-solid-transform.cjs、tests/browser-solid-properties.cjs、README.md、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、.codex/rules/editor-behavior.md、dist/index.html、dist/build-report.json；本次浏览器证据位于 qa/solid-transform/，属性回归截图更新于 qa/solid-properties/。
- 验证：`npm run build` 通过，最终构建后的 `npm test` 全部 13 组通过。新增专项覆盖五类实体的三轴刚体旋转、倾斜后的本地尺寸、正负角点与固定对角点、直接拖角点、尺寸下限、接近退化视角、宿主/方向空洞/编组标签、整层与多选、网格/Ctrl/Shift、原子撤销重做及取消/工具/视图切换、锁定、输入/IME、JSON 往返及 SVG 手柄排除。`node tests/browser-solid-transform.cjs` 在 Chrome 中通过真实 W/E/R/L 按键、旋转环/角点/本地轴命中与拖动、对角点固定、撤销重做/Esc、文本输入、锁定、JSON 与三视图同步检查，无页面异常，保存三张截图及 report.json；首次 Chrome 启动被沙箱 EPERM 拦截，获准后运行通过。`node tests/browser-solid-properties.cjs` 的真实属性输入、撤销重做、三视图、锁定及 JSON 回归通过；`node --test tests/changelog-hooks.test.cjs` 的 15 项检查通过。
- 验证：使用工作区 Python 运行 `tools/build-manual.py` 成功；Node.js 只读检查确认 R/L 工具栏标记、正式种子为空、全部帮助步骤在内置及两份外部教程中同步，构建脚本占位符无残留。`node --check` 检查 src/world-transform.js、src/geometry.js、tests/verify-solid-transform.cjs、tests/browser-solid-transform.cjs 与 tools/build.mjs 均通过。未运行 Windows 封装、桌面启动或手机真机检查，本次更新离线网页与源码，未生成 Windows 程序。

## 2026-10-22 · 移除快捷键提示与底部状态栏

- 变更：删除左侧“快捷键需英文输入法。”小字，移除画布底部显示“已自动暂存 · 下载 JSON 可长期保留”的整个状态栏及其样式；画布利用释放的高度。下载锚点和现有脚本依赖的状态节点移至隐藏容器，保留自动暂存、工程下载与导出操作。
- 影响文件：src/editor.html、src/editor.css、dist/index.html、dist/build-report.json；本次浏览器截图与下载证据更新于 qa/endfield-ui/、qa/ui-refine/。
- 验证：`npm run build` 通过。`node tests/browser-ui-shell.cjs` 在 Chrome 中通过深浅主题、桌面与窄屏布局、绘制/撤销、面板切换、帮助、实际 PNG/SVG 下载及尺寸检查；`node tests/browser-document-management.cjs` 通过图稿管理、改名/撤销、实际 JSON 下载与导入、手机宽度管理与自动暂存恢复。两项浏览器检查首次启动均被沙箱 EPERM 拦截，获准后通过。Node.js/jsdom 临时只读检查确认构建页面无快捷键提示或 footer、画布以缩放栏结束、内部状态/下载节点隐藏且正式种子为空；首轮空种子字符串断言受 JSON 排版影响，改为解析 JSON 后通过。复核本次 Chrome 截图，底部状态框已移除。未运行 `npm test` 全套模型回归、Windows 封装、桌面启动或手机真机检查，本次仅删除界面元素与样式，未改模型和交互逻辑。

## 2026-10-22 · 根据终末地官网细化编辑器 UI

- 变更：实际查看终末地官网的手机与桌面界面，将其中紧凑的英文标签与粗体中文标题、黑白信息带、局部黄色操作块和少量斜线纹转译到工具箱。工程、楼层、工具、组件、属性及当前图稿标题采用统一短条标签；组件/事件数量继续使用真实工程数据。细化工具按钮、属性标签、分段页签与弹窗标题的线条和灰阶层级，保留 110% 界面比例。
- 变更：绘图工具、撤销/重做、主题切换、新建弹窗和属性空态改用原创 SVG 线框图标。导出按钮使用文字区与黄色箭头区；新建空间图/曲线图入口使用原创线稿和黑色操作带，提供短促的悬停反馈。两套主题、手机与横屏布局、减少动态效果和键盘焦点继续适用；未引入官方素材或在线依赖，未恢复已移除的底部状态栏。
- 影响文件：src/editor.html、src/editor.css、src/ui-shell.js、src/app.js、dist/index.html、dist/build-report.json、qa/endfield-site-study/README.md；浏览器截图及实际 PNG/SVG 更新于 qa/endfield-ui/，图稿管理证据更新于 qa/ui-refine/。
- 验证：最终源码 `npm run build` 成功；最终构建的 `npm test` 全部 13 组通过。`node tests/browser-ui-shell.cjs` 在 Chrome 中通过浅/深色 360、390、430、768、990、991、1024、1440px 布局、断点与面板焦点、绘制及一次撤销、主题持久化与工程隔离、帮助、实际 PNG/SVG 下载与 PNG 尺寸、离线字体/CSP、减少动态效果、触屏点击区域和 844×390 横屏画布检查；`node tests/browser-document-management.cjs` 通过新增、中文改名/输入法、取消/Esc、撤销重做、实际 JSON 下载导入、手机管理与自动恢复。浏览器最初因沙箱 EPERM 无法启动，获准在沙箱外运行后通过；最终构建上的检查亦通过。逐张复核桌面浅/深色、390px 新建入口与横屏截图。
- 验证：`node .build/check-ui-integration.cjs` 通过桌面固定暂存键与根属性、空种子、嵌入字体与许可、占位符及教程一致性；`node --check src/ui-shell.js`、`node --check src/app.js` 通过。未运行 Windows 封装、桌面程序启动或手机真机检查，本次交付更新后的离线网页版，移动检查使用 Chrome 触屏模拟。

## 2026-10-22 · 移除空间图标题下方说明

- 变更：移除空间图标题下方“空间图 / 三视图编辑”小字，隐藏该说明行并清空内容；平面、立面、立体和图稿切换后均不再显示，保留图稿名称及曲线图说明。
- 影响文件：src/app.js、dist/index.html、dist/build-report.json。
- 验证：`npm run build` 通过；通过 PowerShell here-string 管道交给 `node` 的临时 jsdom 检查通过，覆盖编辑器初始化、三种空间视图中说明行隐藏且无占位、图稿名称保留、曲线图说明和切回空间图，未发现脚本异常。未运行全套模型回归、真实浏览器、Windows 封装和桌面启动，本次仅移除标题说明文字。

## 2026-10-22 · 画布选择组件时同步移动工具与高亮

- 变更：在画布中点击新组件或从整层选择切换到单件时，先将工具切到“移动组件”，再统一更新选择、绘图工具栏高亮、aria-pressed 和编辑手柄，避免沿用旋转、大小或顶点工具；Ctrl/Command 点击增减选择时同样同步。点击当前组件本体仍保留主动选用的旋转工具，旋转环和尺寸手柄的操作入口继续保留；选中锁定组件时按原限制回退到“选择”。选择和工具切换不新增工程撤销记录。
- 影响文件：src/app.js、tests/browser-tool-selection.cjs、dist/index.html、dist/build-report.json；专项浏览器截图与报告位于 qa/tool-selection/，现有手柄回归证据更新于 qa/solid-transform/。
- 验证：修改前运行 `node tests/browser-tool-selection.cjs`，复现从旋转工具点击另一个组件后实际工具仍为 rotate 的失败。修复后 `npm run build` 通过，`npm test` 全部 14 组回归通过；`node tests/browser-tool-selection.cjs` 在 Chrome 中通过平面/立面/立体图、旋转/大小/顶点切换、新组件按下及松开时的实际工具与 active/aria-pressed 同步、旧手柄移除、同件保留旋转、Ctrl 多选增减、锁定回退及几何/历史不变检查，无页面异常，并保存最终截图与报告。`node tests/browser-solid-transform.cjs` 通过真实 W/E/R/L 按键、移动/旋转/尺寸手柄命中与拖动、固定对角点、撤销重做/Esc、输入/锁定、JSON 和三视图回归。Chrome 首次在沙箱内因 EPERM 无法启动，获准在沙箱外运行后通过；专项驱动曾错误从 scene.hits 查找实体面，改为从 scene.faces 获取真实命中点后通过。`node --check src/app.js`、`node --check tests/browser-tool-selection.cjs` 通过，复核最终高亮截图。未运行 Windows 封装、桌面程序启动和手机真机检查，本次修复网页选择交互并更新离线构建。

## 2026-10-22 · 支持 FBX 和 OBJ 三维模型导出

- 变更：在现有“导出图稿”窗口新增 FBX / OBJ 文件格式，空间图可导出所有可见楼层的平面、墙壁、楼梯、爬梯和旋转楼梯。复用共享几何并对凹轮廓、多空洞、圆弧与椭圆轮廓进行三角化，保留世界位置、三轴旋转、楼层高度和宿主贯穿空洞；隐藏组件和隐藏楼层不导出。模型导出不按当前视图、选中范围或预览取景裁切，预览排除文字、路线、标记及编辑辅助元素，并显示实体和三角面数量。
- 变更：FBX 输出离线生成的 7.4 二进制文件，包含分对象网格、法线、基础颜色及透明度；OBJ 输出单个带对象名称和法线的几何文件，不生成 MTL。两者保持坐标数值 1:1、Z 轴向上，FBX 单位为厘米。模型格式下隐藏图片倍率、输出范围与参考线设置，明确内容和单位；曲线图禁用模型格式并自动回到 PNG，空图禁用下载并给出原因。关闭或切换格式时取消尚未下载的旧模型；文件名自动避免重复扩展名。保留 PNG / SVG 的导出范围和异步下载语义。
- 变更：新增网格导出模块并接入脚本构建；three 0.180.0 仅作为开发测试依赖，用独立 FBXLoader / OBJLoader 验证实际文件，不进入离线网页。同步内置帮助、两份外部教程、README、项目上下文及验证映射，将模型导出回归接入 npm test。
- 影响文件：src/mesh-export.js、src/export-preview.js、src/editor.html、src/help/content.json、tools/build.mjs、package.json、package-lock.json、tests/verify-mesh-export.cjs、tests/browser-mesh-export.cjs、README.md、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、.codex/rules/validation.md、dist/index.html、dist/build-report.json；实际模型/图片下载、预览截图与 browser-report.json 位于 qa/mesh-export/。
- 验证：npm run build 成功；npm test 全部 14 组通过。新增专项通过独立读取器验证两种文件的对象数、三角面数、有限坐标、单位法线、世界包围盒和 FBX 颜色/透明度；覆盖凹外轮廓、共线点、多处及凹空洞的体积与射线贯穿、定向墙洞、圆弧墙/椭圆、五类旋转实体、楼层高度、隐藏范围、两层小楼、模型/历史不变、空图/曲线图限制及切换/关闭取消异步下载。node tests/browser-mesh-export.cjs 在 Chrome 中通过真实格式选择、文件名、预览拖动缩放、FBX/OBJ 实际下载及独立导入、三视图下全楼层输出、390px 设置/下载入口、空图/曲线图和原 PNG/SVG 实际下载，无页面/CSP 异常或在线请求；小楼两种输出均为 15 个实体、694 个三角面。Chrome 首次启动被沙箱 EPERM 拦截，获准后完成检查；首轮驱动使用 Playwright isDisabled() 检查 option 时误判，改为检查原生 disabled 属性后通过，最终构建上的浏览器复核亦通过。
- 验证：使用工作区 Python 执行 tools/build-manual.py 成功；node .build/check-ui-integration.cjs 通过正式空种子、桌面注入属性/暂存键、嵌入字体/许可、占位符和教程同步检查。node --check 检查新增模块、导出预览、构建脚本及两份新增测试均通过；node --test tests/changelog-hooks.test.cjs 的 15 项通过。测试依赖下载首次因离线缓存缺包失败，经允许后安装成功。未运行 Windows 封装、桌面启动、手机真机或 Blender/Unity/Unreal 等目标软件导入；文件兼容性由独立 Three.js 读取器及几何断言验证，本次交付源码和离线网页。

## 2026-10-22 · 依 endfield-design 再设计编辑器工作面

- 变更：按“地图与区域导航”家族重构视觉层次，让真实图稿成为视觉锚。新增烟黑工程管理停靠区，以纸灰面板、混凝土灰间隙和内嵌画布区分工程、绘图工具、属性与内容；保留原有信息架构、110% 界面比例和深浅主题。
- 变更：主要文件操作与新增入口采用胶囊和圆形图标章；工具、楼层、组件与页签采用明暗反转及黄色边标。移除全局按钮切角和多色注册条，把斜纹收敛到属性标题；入口使用低对比网格及空间/曲线的明暗错位插图，补足文字底部留白。延续手机面板、触屏目标、横屏布局、键盘焦点和减少动态效果支持。未引入官方素材、在线资源或新依赖。
- 影响文件：src/editor.html、src/editor.css、dist/index.html、dist/build-report.json；补充视觉检查驱动 .build/inspect-endfield-redesign.cjs，设计说明、修改前后截图与报告位于 qa/endfield-redesign/；既有浏览器证据更新于 qa/endfield-ui/、qa/ui-refine/、qa/solid-properties/、qa/tool-selection/ 和 qa/mesh-export/。
- 验证：npm run build 成功。本轮首版构建的 npm test 全部 14 组通过，其后仅调整 CSS；最终构建上的 node tests/browser-ui-shell.cjs、node tests/browser-document-management.cjs、node tests/browser-solid-properties.cjs、node tests/browser-tool-selection.cjs 和 node tests/browser-mesh-export.cjs 均通过，覆盖深浅主题、360/390/430/768/990/991/1024/1440px、844×390 触屏横屏、图稿管理/中文输入、属性与选择高亮、撤销重做、面板/键盘焦点、JSON 实际下载导入、PNG/SVG/FBX/OBJ 实际下载及模型独立读取；无页面/CSP 异常或在线资源请求。
- 验证：node .build/inspect-endfield-redesign.cjs 通过深浅主题至 1600px 的 18 个入口布局、文字留白、长名称无横向溢出及指定操作控件的文字对比度抽样（最低约 11.64:1），生成 15 张补充截图与 report.json；已实际打开复核桌面深浅色、选中组件、入口、手机属性、曲线、导出窗口及横屏截图。node .build/check-ui-integration.cjs 通过空种子、桌面注入属性/暂存键、字体/许可和教程一致性检查。Visual、Responsive、Interaction 均为 verified（Chrome）；未运行 Windows 封装、桌面启动或手机真机检查，本轮交付源码与离线网页，移动端使用浏览器模拟。

## 2026-10-23 · 固定虚幻单位网格与整格搭建

- 变更：空间图新增“图稿设置 → 网格 → 每格 / 虚幻单位”，默认 100 UU（1 米），支持 1–10000 的整数；设置随 JSON、自动暂存及撤销重做保存，旧工程自动使用 100。显示网格和吸附共用该尺寸，缩放不再改变每格代表的世界尺寸。平面、立面和立体网格锚定世界原点；网格过密时隐藏对应线族，保留近地平线淡出和有限线数，避免自适应换成另一档单位间距。
- 变更：开启网格吸附后，新建平面、墙壁、空洞、楼梯、爬梯和旋转楼梯按整格尺寸构建；虚影与实际放置使用同一约束，实体长宽高按网格取整，至少一格，平面表面保留楼层高度。移动按主组件包围框边界进行绝对对齐，修复仅取整位移导致原本偏离网格的组件仍偏离；保持拖动维度、编组相对位置及宿主关联。二维尺寸边/角点、三维本地尺寸轴/角点及尺寸数值属性使用图稿网格，三维尺寸保留固定对角点；方向键按整格移动，整层高度吸附以楼层基准为参照。网格吸附优先于组件边和顶点对齐，Ctrl/Command 临时暂停；保留单次撤销、重做、取消、Alt 复制及无效空洞回滚。切换开关不批量改写已有组件；文字字号、标记图标和组件内部细节沿用原语义。
- 变更：新增共享网格约束片段并接入构建，将新增专项纳入 npm test（现为 15 组）；同步吸附提示、内置帮助、外部教程、项目上下文与验证入口。为支持大网格下爬梯整格厚度，将其模型厚度上限同步至 10000 UU。
- 影响文件：src/grid-snapping.js、src/model-features.js、src/render-features.js、src/app.js、src/interactions.js、src/advanced-interactions.js、src/move-snapping.js、src/transform-snapping.js、src/world-move.js、src/world-transform.js、src/ui-features.js、src/geometry.js、src/editor.html、src/help/content.json、tools/build.mjs、package.json、tests/verify-grid-snapping.cjs、tests/browser-grid-snapping.cjs、tests/verify-horizon.cjs、tests/verify-world-move.cjs、tests/verify-solid-transform.cjs、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、.codex/rules/validation.md、dist/index.html、dist/build-report.json；浏览器证据在 qa/grid-snapping/。
- 验证：npm run build 通过；npm test 全部 15 组通过。新增专项验证旧工程缺省、无效网格拒绝、设置历史与 JSON、三视图及多档缩放的世界网格坐标、矩形创建、楼梯/爬梯/旋转楼梯在平面与立面放置，以及 1/10/75/250/1000 UU 网格尺寸、原本偏离网格及负坐标组件的绝对移动、Ctrl 暂停、主/子宿主与编组 Alt 复制取消、空洞重叠回滚、整层基准高度、二维尺寸边、三维尺寸轴固定对角点和数值属性。node tests/browser-grid-snapping.cjs 在 Chrome 中通过真实设置输入、创建拖拽、虚影放置、滚轮缩放、二维边命中、三维移动与尺寸手柄、撤销重做/Esc、JSON 恢复及 390px 设置入口，无页面异常或在线请求；已查看桌面网格和手机设置截图。
- 验证：使用工作区 Python 执行 tools/build-manual.py，通过 8 章 / 7 段离线 GIF 的同步；node .build/check-ui-integration.cjs 通过正式空种子、字体/许可、构建占位符、桌面注入属性及教程集成。node --check 检查新增约束片段和浏览器驱动通过。首轮旧回归的 40/10 单位和自适应网格计数预期已按新行为更新；浏览器驱动补齐撤销重做后的重新选择，避开快速连点触发列表改名后通过。未运行 Windows 封装、桌面程序启动或手机真机检查，本次交付源码与离线网页，窄屏由 Chrome 模拟。
- 验证：最终构建上的 npm test 15 组与 Chrome 网格专项再次通过；node --test tests/changelog-hooks.test.cjs 的 15 项通过，教程与桌面注入集成复核通过。


## 2026-10-23 · 居中楼层显示隐藏圆点

- 变更：楼层列表的显示／隐藏按钮改用独立网格居中、对称内边距与固定宽度，修复沿用通用按钮不对称内边距造成圆点偏左的问题；实心、空心两种状态均居中，保留触屏最小点击区域。
- 影响文件：src/editor.css、dist/index.html、dist/build-report.json；浏览器截图与报告位于 qa/floor-visibility/。
- 验证：npm run build 通过；node tests/verify-spatial-update.cjs 通过。最终构建通过 PowerShell here-string 管道交给 node 的临时 Playwright／Chrome 检查，覆盖 1440／1024／768／390px、浅色／深色及显示／隐藏共 16 种组合，圆点文字边界中心与按钮中心的最大偏差小于 0.008px，点击切换、撤销重做正常，当前楼层和组件几何不变，无页面异常或横向溢出；已打开复核桌面浅色及手机深色截图。未运行全套模型回归、Windows 封装、桌面启动和手机真机检查，本次仅修正局部 CSS 对齐并更新离线网页。

## 2026-10-23 · 修复圆形平面首次放置并精简网格设置

- 变更：修复网格吸附开启时，圆形/椭圆形平面刚放置显示为矩形、移动后才恢复轮廓的问题。统一对图稿内组件及尚未加入图稿的临时组件采样曲线轮廓，避免放置前尺寸计算把外接矩形写入几何缓存；首次画面、填充命中、撤销重做及 JSON 恢复立即使用正确圆形或椭圆形。
- 变更：删除图稿网格设置下“默认 100 UU（1 米）……”整段说明，将网格尺寸字段标签按要求改为“每个/cm”，同步内置帮助及外部说明中的字段名称；网格数值及保存格式沿用原设置。
- 影响文件：src/curved-geometry.js、src/app.js、src/help/content.json、tests/verify-grid-snapping.cjs、tests/browser-ellipse-placement.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json；本次浏览器截图和报告位于 qa/ellipse-placement/。
- 验证：修改前新增专项真实复现 ellipse renders curved immediately, grid true（首次可见面仅 4 个点，预期曲线 32 个点）。修复后 npm run build、node tests/verify-grid-snapping.cjs 及 npm test 全部 15 组通过。圆形与椭圆形均覆盖网格开/关、首次可见轮廓、外接框角落不被填充或误选、中点命中和撤销重做；共享几何、空间交互、吸附与模型导出回归通过。
- 验证：node tests/browser-ellipse-placement.cjs 在真实 Chrome 中通过圆形/椭圆形的网格开/关四种放置、未移动前画面与 SVG 路径均为 32 点曲线、外接框角落命中排除、撤销重做和 JSON 恢复，以及桌面/390px 的“每个/cm”标签、说明移除和无横向溢出；无页面异常或在线请求，已查看圆形、椭圆形首次放置及手机设置截图。浏览器驱动首轮在多图稿工程载入后选到了首张图稿，改为隔离单图稿夹具后通过。
- 验证：使用工作区 Python 执行 tools/build-manual.py，同步 8 章 / 7 段离线 GIF 的外部教程；node .build/check-ui-integration.cjs 通过离线构建、空种子、字体/许可、桌面注入属性和教程集成。node --check 检查 src/curved-geometry.js、src/app.js 和 tests/browser-ellipse-placement.cjs 通过。未运行 Windows 封装、桌面程序启动或手机真机检查，本次更新源码及离线网页。

## 2026-10-23 · 更正网格标签并移除单位说明输入项

- 变更：将网格尺寸标签更正为“每格/cm”，同步内置帮助、外部教程和既有浏览器检查中的标签；从图稿设置的当前楼层区域删除“单位说明”输入项。
- 影响文件：src/app.js、src/help/content.json、tests/browser-ellipse-placement.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json；既有浏览器证据更新于 qa/ellipse-placement/。
- 验证：npm run build 通过；使用工作区 Python 执行 tools/build-manual.py 通过；node .build/check-ui-integration.cjs 通过。对最终构建执行一次性 jsdom 检查，确认网格标签为“每格/cm”且不存在 doc-unit 输入项或“单位说明”文字。node tests/browser-ellipse-placement.cjs 在 Chrome 中通过桌面/390px 标签与已删除网格说明检查，并通过圆形/椭圆形放置、撤销重做及 JSON 回归，无页面异常或在线请求。未运行完整 npm test 或 Windows 封装，本次仅调整标签和移除设置输入项，未修改模型或几何行为。

## 2026-10-23 · 清理项目生成目录与临时文件

- 变更：将可重新安装的 node_modules/、.build/ 内旧界面备份及一次性检查脚本、qa/ 内历史截图/报告/测试工程与模型导出样本，以及 dist/build-report.json 移入 Windows 回收站，共 11,415 个文件、169,701,007 字节（约 161.84 MiB）。删除目标均先核对绝对路径位于本项目内；保留源码、测试与夹具、正式种子和示例、教程及媒体、字体与许可证、桌面源码、构建工具、.codex/ 配置及技能，以及可直接打开的 dist/index.html。历史日志原文保留，旧 qa/ 证据可在重新执行对应检查后生成。
- 变更：新增根目录 .gitignore，排除开发依赖、临时构建/发布/QA 输出、构建报告、QA 页面、Python 缓存及系统杂项；README 补充可清理内容及先运行 npm ci 恢复开发依赖的说明。
- 影响文件：node_modules/、.build/、qa/、dist/build-report.json（移出项目目录）；.gitignore、README.md、logs/CHANGELOG.md；dist/index.html 在清理前重新构建并保留。
- 验证：清理前 npm run build 成功，npm test 全部 15 组应用回归通过；node --test tests/changelog-hooks.test.cjs 的 15 项通过；node .build/check-ui-integration.cjs 通过离线网页、空种子、嵌入字体/许可、桌面注入属性及教程集成检查，该临时检查脚本随后一并清理。清理后使用不依赖 npm 包的 Node.js 检查，确认 27 个构建拼装脚本、教程 GIF/PNG、字体/许可、锁文件齐全，离线网页内嵌脚本可解析、正式种子为空且无未替换占位符；276 个源码/资源/测试/配置文件的清理前后 SHA-256 全部一致，清理目标均已不存在。
- 验证：未运行真实浏览器交互、Windows 封装或桌面启动，本次仅清理项目生成内容并补充目录维护说明，未改编辑器逻辑。依赖清理后再次构建或运行应用回归需先执行 npm ci；直接打开 dist/index.html 无需安装依赖。

## 2026-10-23 · 重写 Git 忽略规则

- 变更：按依赖、构建与发布、检查输出、Python 环境、本机配置和临时文件重组 .gitignore。忽略各层 node_modules、桌面封装与发布目录、QA 和自动化报告、缓存、环境配置及系统杂项；dist/ 仅保留正式离线单页 index.html，环境配置示例允许提交。继续保留源码、教程媒体、字体与许可、示例工程、测试夹具、项目协作配置和变更日志。
- 影响文件：.gitignore、logs/CHANGELOG.md。
- 验证：通过 PowerShell here-string 运行临时 Node.js 断言脚本，调用 git check-ignore --no-index --verbose --non-matching -z --stdin，331 个路径检查全部通过，包含 38 个应忽略示例、37 个应保留示例及 285 个当前项目文件；确认当前文件均可跟踪，并检查 .gitignore 无 BOM、无行尾空白且以换行结束。未运行应用构建、应用回归、浏览器操作或 Windows 封装，本次只调整 Git 忽略规则，未修改应用实现或构建脚本。


## 2026-10-23 · 修复路线箭头尖端圆包

- 变更：将路线线身收进三角箭头内部，修复圆形端帽伸出尖端、看起来像额外粘了一块的问题。保持箭头尖端对应原路线节点，平滑路线裁短后仍使用原贝塞尔曲线；起点、终点、双端、自动/手动描边及选中轮廓共用修正后的线身，PNG/SVG 导出同步生效。短路线按可用长度缩小箭头，线身过粗时仅绘制三角形，投影重合时避免退化箭头。
- 影响文件：src/render.js、src/render-features.js、src/advanced-interactions.js、dist/index.html、dist/build-report.json；临时浏览器检查驱动为 .build/inspect-route-arrows.cjs、.build/verify-route-arrows.cjs，修改前后截图、选中状态、预览、实际 PNG/SVG 与 report.json 位于 qa/route-arrow/。
- 验证：npm run build 成功；最终构建的 npm test 全部 15 组通过。node .build/verify-route-arrows.cjs 在真实 Chrome 中通过 246 个三视图、直线/平滑、四种箭头、三档线宽、实线/虚线/点线及短路线/投影重合检查，18 次尖端像素比较确认线身不再改变三角尖轮廓；选中轮廓使用相同路径，节点位置与 JSON 恢复正常。实际下载的 1000×700 PNG/SVG 逐像素一致，均不含选择/节点辅助元素，无页面异常或在线请求；已打开复核修改前后、选中状态和实际 PNG。node --check src/render.js、node --check src/render-features.js 与相关文件 git diff --check 通过。未运行 Windows 封装、桌面程序启动或手机真机检查，本次更新源码和离线网页。

## 2026-10-23 · UE 式三轴属性面板与多选共有值编辑

- 变更：属性面板改为可折叠的“组件”“变换”“外观与参数”分组；五类实体的位置、旋转、长宽高各以一行 X/Y/Z 输入显示，三轴使用红、绿、蓝标记。位置精确设置各组件原点（Z 相对楼层），旋转复用原有方向矩阵，长宽高使用旋转前的本地实体尺寸；只修改输入对应的轴，尺寸继续遵循网格，圆弧和旋转楼梯保留径向联动。加宽桌面侧栏，保留深浅主题及窄屏面板。
- 变更：多选汇总所有独立选中组件的共有属性，相同值直接显示，不同值显示“多个值”，名称、数值、下拉选项、文字和颜色均支持；不再显示最后选中组件的单件值。输入新值会统一应用到各件，保留其他轴，连续输入合为一次批量撤销；输入后失焦不会因旋转或尺寸浮点误差重复创建历史。不同类型仅显示共同支持字段，任一所选组件锁定时禁止编辑，无效批量变更整批回滚。附属空洞随宿主处理，避免重复变换；独立选择空洞仍编辑自身属性。输入时同步其他派生属性且保留焦点，空数字不会误写为零，折叠状态在重绘后保留。
- 变更：接入独立的属性编辑片段，共用组件字段生成单选和多选面板，复用三维尺寸约束；新增自动与真实浏览器专项，将属性回归接入 npm test。同步内置帮助、外部教程、项目上下文和验证入口。
- 影响文件：src/property-inspector.js、src/app.js、src/world-transform.js、src/editor.css、src/help/content.json、tools/build.mjs、package.json、tests/verify-property-inspector.cjs、tests/browser-property-inspector.cjs、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、.codex/rules/validation.md、dist/index.html、dist/build-report.json；截图和报告位于 qa/property-inspector/，既有单件属性截图更新于 qa/solid-properties/。
- 验证：npm ci 成功；npm run build 成功。node tests/verify-property-inspector.cjs 通过逐轴混合值、改变主选择不影响汇总、空值保护、名称/颜色/下拉/文本批量设置、一次撤销与重做、五类旋转实体各轴尺寸、原点不变、网格/圆形联动、宿主空洞、锁定、整批回滚、欧拉角奇异位置、JSON 及三视图；补充输入和原生 change 提交不重复记入历史的断言通过。node tests/verify-world-move.cjs、node tests/verify-solid-transform.cjs、node tests/verify-grid-snapping.cjs 通过。
- 验证：node tests/browser-property-inspector.cjs 在真实 Chrome 中通过 Ctrl 点击多选、实际文本/数字/颜色输入、焦点、批量历史、分组折叠、锁定、三视图及 JSON；1440/1024/991/768/390/360px 的深浅主题共 12 种组合无横向溢出，三轴始终同排，窄屏批量编辑正常，无页面异常或在线请求；已打开复核桌面深色及手机浅色截图。首轮检查发现 1024px 旧断点覆盖新增侧栏宽度，修正 CSS 顺序后通过。node tests/browser-solid-properties.cjs 通过已有单件输入、撤销重做、三视图、锁定、楼梯参数及 JSON 回归。
- 验证：使用工作区 Python 执行 tools/build-manual.py 成功；一次性 Node.js 离线集成检查通过脚本解析、无构建占位符、正式空种子、属性模块及全部教程条目的内外同步。node --check 检查属性模块、app、world-transform 和两份新测试通过；node --test tests/changelog-hooks.test.cjs 的 15 项通过；git diff --check 通过。
- 验证：本任务首次 npm test（新增专项接入前）15 组通过；最终构建的 npm test 在 verify-v7.cjs 的导出预览 ready 断言失败。定位为工作区同期其他修改从 src/editor.html 删除 export-model-note，而 src/export-preview.js 的 exportControls 仍读取该元素的 hidden 属性；该修改不属于本任务，已保留并如实记录，最终全套不能记为通过。未运行 Windows 封装、桌面程序启动或手机真机检查；本次交付源码及离线网页。

## 2026-10-23 · 移除多选属性面板提示文字

- 变更：删除多选属性面板顶部“共有属性 · 不同值显示‘多个值’”一行提示，保留选中数量、字段内“多个值”及批量编辑行为。
- 影响文件：src/app.js、dist/index.html、dist/build-report.json；浏览器证据更新于 qa/property-inspector/。
- 验证：npm run build 成功；一次性 Node.js 断言确认源码及构建页面已无该提示。node tests/browser-property-inspector.cjs 在 Chrome 中通过多选、混合值、输入、批量历史、折叠、锁定、三视图、JSON，以及 12 种屏幕宽度/主题组合和窄屏批量编辑，无页面异常或在线请求。未运行完整 npm test、Windows 封装、桌面启动或手机真机检查，本次仅删除一行界面提示并更新离线页面。

## 2026-10-23 · 精简组件属性空态与楼层提示

- 变更：删除组件属性空态中的平行四边形装饰图标及“选择组件后编辑属性。”，保留“未选择组件”状态；无图稿时保留“暂无图稿”和新建/打开引导。删除图稿设置当前楼层下“立面图拖动单件改变相对高度，楼层全选移动改变基准高度。”提示，保留楼层名称、基准高度及楼层操作。
- 影响文件：src/app.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次浏览器截图与报告位于 qa/inspector-cleanup/。
- 验证：npm run build 通过；node tests/verify-property-inspector.cjs 通过。通过 PowerShell here-string 管道交给 node 执行临时 Playwright/Chrome 检查，确认无图稿引导、未选择组件时无图标与提示、选中后属性字段正常，1440/390px 的深浅主题四种组合无横向溢出，楼层字段仍可见且提示已移除，无页面异常或在线请求；已打开复核桌面与窄屏浅色截图。git diff --check -- src/app.js dist/index.html logs/CHANGELOG.md 通过。未运行全套 npm test、Windows 封装或桌面程序启动，本次只精简界面提示与空态装饰。

## 2026-10-23 · 调整组件属性空态排版

- 变更：将“未选择组件”从靠左的粗体标题调整为居中的轻量状态文字；用低对比底色、上下细分隔线及均衡留白组织空白属性区，深浅主题复用现有颜色变量。无图稿引导沿用同一布局；已移除的图标和说明文字保持移除。删除失效的空态图标样式。
- 设计：局部 Redesign，沿用地图与区域导航家族、画布为视觉锚点及现有中性色/系统黄主题；签名是选中时呈现属性、未选中时以安静的占位区表示状态。省略图标、额外英文、编号与强调色装饰，保留工具界面的扫描层次。
- 影响文件：src/editor.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；截图和检查报告位于 qa/inspector-empty-state/。
- 验证：npm run build、node tests/verify-property-inspector.cjs 通过。通过 PowerShell here-string 管道交给 node 执行临时 Playwright/Chrome 检查，1440/1024/768/430/390/360px 与深浅主题共 12 种组合下，空态文字水平/垂直居中，无横向溢出，文字对比度检查通过；选中组件后空态消失且名称可编辑，切换图稿设置及清空选择后正常。无图稿引导保留，无页面异常或在线请求。视觉 verified（已打开检查桌面浅色、手机深色截图）；响应式 verified（Chrome 模拟）；交互 verified（真实浏览器选中、输入、切换及清空）。git diff --check -- src/editor.css dist/index.html logs/CHANGELOG.md 通过。未运行全套 npm test、Windows 封装、桌面程序启动或手机真机检查，本次仅调整局部 CSS。

## 2026-10-23 · 移除 S 切换大小工具的旧快捷键

- 变更：移除 S 到大小工具的兼容映射。平面、立面和立体图中，选中组件后按 S 或 Shift＋S 均保持当前工具；R 继续切换大小工具，Ctrl＋S 仍暂存工程。同步内置帮助、外部教程、README 和项目上下文中的快捷键说明，并更新离线网页。
- 影响文件：src/keyboard.js、src/help/content.json、README.md、.codex/project-context.md、tests/verify-solid-transform.cjs、tests/browser-solid-transform.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json；浏览器报告与截图位于 qa/solid-transform/。
- 验证：修复前先构建并运行新增的 node tests/verify-solid-transform.cjs 断言，复现 plan: S preserves select 失败，实际工具为 size。修复后 npm run build、node tests/verify-solid-transform.cjs、node tests/verify-world-move.cjs 通过；覆盖三视图、选择/移动/旋转状态、大小写 S、缺少物理按键代码的回退、输入法物理 KeyS、R、几何及撤销历史不变，以及既有变换与移动回归。node tests/browser-solid-transform.cjs 在真实 Chrome 中通过三视图 S/Shift＋S 不切工具、R 切换、Ctrl＋S 本地暂存，并通过 W/E/R 实际手柄拖动、撤销重做、Esc、属性输入、锁定、JSON、宿主和 SVG 辅助元素排除检查，无页面异常。浏览器首轮驱动将 Ctrl＋S 误作 JSON 下载并等待超时，按实际暂存语义改为核对 localStorage 后通过。
- 验证：使用工作区 Python 执行 tools/build-manual.py 成功；一次性 Node.js 检查确认离线网页及两份外部教程均含当前快捷键且无“S 兼容”。node --check 检查 keyboard 与两份修改的测试通过，git diff --check 通过。npm test 在首组 verify-v7.cjs 的 exportPreview.ready 断言失败；检查发现当前工作区 src/editor.html 缺少 export-model-note，而 src/export-preview.js 仍读取其 hidden 属性，这是已有的导出预览问题，本次未修改相关功能，其余未执行的全套回归不记为通过。未运行 Windows 封装或桌面程序启动，本次交付源码与离线网页。

## 2026-10-23 · 变换数值支持左右拖动调节

- 变更：位置、旋转、长宽高的九个数值框及其 X/Y/Z 色块均支持按住横向拖动，向右增大、向左减小；单击仍可输入，拖动超过 4px 才进入调值，避免轻微手抖误改。增加横向调值光标、拖动中的轴色强调与悬停操作提示，不新增常驻说明文字。Shift 将增量缩为十分之一，切换修饰键时不跳值；尺寸沿用网格及径向联动约束，Ctrl/Command 暂停网格；最小尺寸不反转，到达下限后反向拖动立即恢复增长。
- 变更：多选拖动给每个独立组件的对应轴增加相同增量，保留原有数值差，直接输入仍统一设置。预览每次从拖动起始状态计算，验证失败时整批保留上一次有效状态；附属空洞随宿主一次变换。松开仅提交一条撤销记录，预览不写历史；Esc、Ctrl/Command+Z/Y、指针取消、捕获丢失、窗口失焦、尺寸变化及切换工具/选择/视图等操作恢复原状态，结束后释放捕获、光标和临时选字状态。输入及工程载入复用现有模型、历史和保存流程。
- 变更：扩展自动属性回归，新增真实浏览器拖动专项；同步内置帮助、外部教程、项目上下文和验证映射。
- 影响文件：src/property-inspector.js、src/app.js、src/editor.css、src/help/content.json、tests/verify-property-inspector.cjs、tests/browser-property-scrub.cjs、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、.codex/rules/validation.md、dist/index.html、dist/build-report.json；本次拖动证据位于 qa/property-scrub/，既有属性证据更新于 qa/property-inspector/ 和 qa/solid-properties/。
- 验证：npm run build 成功；node tests/verify-property-inspector.cjs 通过既有属性、多选、模型/JSON 回归及新增九个拖动字段、预览不记历史、一次撤销、取消与多选差值检查。node tests/verify-world-move.cjs、node tests/verify-solid-transform.cjs、node tests/verify-grid-snapping.cjs 通过。
- 验证：node tests/browser-property-scrub.cjs 在真实 Chrome 中通过三个视图的全部九个数值拖动、实时预览/单次撤销重做、色块向左调小、多选位置/角度/尺寸差值、Shift 及中途修饰键切换、网格/Ctrl、尺寸下限及反向恢复、宿主空洞/旋转楼梯、七类取消路径、无效批量预览保留最后有效值、普通点击/手抖/输入、锁定及 390px 面板，无页面异常；已查看窄屏截图。首轮驱动把平滑移动过程中的有效中间帧误当成无效结果，改为直接发送一次无效位置以准确验证回滚后通过。node tests/browser-property-inspector.cjs 和 node tests/browser-solid-properties.cjs 在最终构建通过既有多选/单件输入、焦点、历史、锁定、三视图、JSON 及 12 种宽度/主题组合检查。
- 验证：使用工作区 Python 执行 tools/build-manual.py 成功；一次性 Node.js 检查通过离线脚本解析、全部帮助条目的内外同步、新拖动字段接入及此前删除的多选提示保持缺席。node --check 检查属性片段、app 及两份相关测试通过；git diff --check 通过。npm test 本次仍在 tests/verify-v7.cjs:34 的导出预览 ready 断言失败，沿用已记录的导出说明元素被删除而代码仍读取的问题，未记为全套通过；本任务保留该独立修改。未运行 Windows 封装、桌面启动、手机真机或真实触屏手势检查，本次更新源码及离线网页，窄屏使用 Chrome 模拟。

## 2026-10-23 · 立体视角改为右键拖动

- 变更：立体图旋转摄像机由左键拖动空白处改为按住右键拖动；可从空白处、组件或变换手柄开始，旋转时保持组件选择、几何及撤销历史。左键空白拖动不再旋转，左键单击空白处仍取消选择，组件选择和编辑继续使用左键。右键移动超过 5px 才旋转，右键单击或轻微抖动仍打开组件菜单；兼容浏览器在按下或松开右键时派发 contextmenu，拖动中及松开后不误弹菜单。中键和空格平移、反转方向、俯仰范围、Esc 结束拖动及右键退出创建沿用原行为。
- 变更：同步立体图空态提示、内置帮助、README 和外部教程；将已有俯仰及空间回归、历史浏览器片段中的旋转手势改为右键，并补充左键不旋转和右键确实改变角度的断言。
- 影响文件：src/app.js、src/help/content.json、README.md、tests/verify-min-pitch.cjs、tests/verify-spatial-update.cjs、tests/browser-spatial-update.js、tests/browser-world-move.js、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；临时浏览器驱动为 .build/verify-right-orbit.cjs，报告及截图位于 qa/right-orbit/。
- 验证：npm run build 成功；使用工作区 Python 执行 tools/build-manual.py 成功。node tests/verify-min-pitch.cjs、node tests/verify-horizon.cjs、node tests/verify-spatial-update.cjs、node tests/verify-world-move.cjs、node tests/verify-solid-transform.cjs 通过；旧空间回归最初仍发送左键，更新为右键后通过。最终构建重新通过俯仰及空间回归。
- 验证：node .build/verify-right-orbit.cjs 在真实 Chrome 中通过空白处/未选中组件/W、E、R 手柄上的右键拖动、双向角度变化、选择/几何/历史保持、右键菜单及轻微抖动、左键选择/取消选择、中键和空格平移、路线及矩形创建退出、平面/立面菜单、Esc 结束及旋转后组件列表菜单；无页面异常，最终构建重跑通过。node tests/browser-tool-selection.cjs 通过既有三视图左键选择与工具/手柄同步检查。临时驱动首次定位角点时匹配了两个圆，改为取首个命中圆后通过；已查看立体图截图。
- 验证：一次性 Node.js 检查通过离线脚本解析、构建占位符排除及全部内置/Markdown/HTML 帮助条目同步；node --check 检查 app 与修改的四份测试通过，相关文件 git diff --check 通过。npm test 在 tests/verify-v7.cjs:34 的 exportPreview.ready 断言失败；检查确认与历史日志相同，src/editor.html 已缺少 export-model-note，而 src/export-preview.js 的 exportControls 仍读取其 hidden 属性；该已有导出问题不在本次交互修改范围，后续未执行的全套回归不记为通过。两份历史 browser-*.js 片段未端到端执行，本次真实手势由专项 Chrome 驱动覆盖。未运行 Windows 封装或桌面程序启动，本次更新源码及离线网页。

## 2026-10-23 · 精简变换字段与旋转单位

- 变更：删除平面在“外观与参数”中的独立“平面厚度”输入项，厚度仍可通过“变换 → 大小 → Z”调整；墙壁和阶梯类组件的厚度参数保留。将变换行“长宽高”改名为“大小”，旋转单位由“°”改为“度”，保留三轴输入、多选多个值、左右拖动和撤销行为。同步内置帮助与外部教程，既有平面厚度回归改为操作大小 Z 输入。
- 影响文件：src/app.js、src/property-inspector.js、src/help/content.json、tests/browser-solid-properties.cjs、tests/verify-world-move.cjs、tests/verify-grid-snapping.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json；浏览器证据更新于 qa/property-inspector/、qa/property-scrub/ 和 qa/solid-properties/。
- 验证：使用工作区 Python 执行 tools/build-manual.py、npm run build 成功。node tests/verify-property-inspector.cjs、node tests/verify-world-move.cjs、node tests/verify-grid-snapping.cjs 全部通过；node tests/browser-property-inspector.cjs、node tests/browser-property-scrub.cjs、node tests/browser-solid-properties.cjs 在真实 Chrome 中全部通过，覆盖多选、三轴数值输入与拖动、批量差值、网格、历史/取消、锁定、三视图、JSON 和响应式布局。
- 验证：通过 PowerShell here-string 管道运行一次性 Playwright/Chrome 检查，确认平面没有独立厚度控件、墙壁仍有厚度控件，变换三行均显示位置/旋转/大小且大小含三个输入、旋转单位为“度”，生成的两份教程和离线网页同步。已打开复核本次桌面深色及 390px 浅色截图，布局正常。相关文件 git diff --check 通过。未运行全套 npm test、Windows 封装、桌面程序启动或手机真机检查，本次仅精简局部属性界面并已运行相关专项。

## 2026-10-23 · 选中组件后自动切换组件属性

- 变更：从画布或组件列表选中组件后，“属性与设置”自动切换到“组件属性”；再次点击已选组件也会重新打开属性。Ctrl 多选、Shift 列表范围选择、框选及全选沿用同一行为。手动切回“图稿设置”后，普通刷新和清空选择保持该标签；窄屏仅更新内部属性标签，保留当前画布/工具面板，方便继续操作。切换不改组件数据或撤销记录。同步内置帮助、外部教程及离线网页。
- 影响文件：src/app.js、src/component-list.js、src/help/content.json、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次浏览器检查报告位于 qa/selection-properties/report.json。
- 验证：npm run build 成功；使用工作区 Python 执行 tools/build-manual.py 成功。node --check src/app.js、node --check src/component-list.js 通过；node tests/verify-property-inspector.cjs、node tests/verify-component-list.cjs、node tests/verify-world-move.cjs 通过。node tests/browser-tool-selection.cjs、node tests/browser-property-inspector.cjs 在真实 Chrome 中通过既有选择/工具状态、三视图、属性输入、多选、历史及 12 种宽度/主题组合回归。
- 验证：通过 PowerShell here-string 管道交给 node 执行临时 Playwright/Chrome 专项，三视图的列表/画布选中与重复点击、Ctrl 多选、Shift 连选、Ctrl+A、框选自动切换通过；手动图稿设置、空白清选、390px 面板及继续画布操作正常，组件几何与历史不变，无页面异常或在线请求。一次性 Node.js 检查通过脚本解析、无构建占位符及选择说明内外同步；git diff --check 通过。
- 验证：npm test 在首组 tests/verify-v7.cjs:34 的 exportPreview.ready 断言失败；本次检查确认 src/editor.html 缺少 export-model-note，而 src/export-preview.js 的 exportControls 仍读取其 hidden 属性，属于工作区已有导出预览问题，未修改该独立功能，未记为全套通过。未运行 Windows 封装、桌面程序启动或手机真机检查，本次交付源码、教程与离线网页。

## 2026-10-23 · 移除画布底部多选操作提示

- 变更：删除画布底部“Ctrl 点击多选 / 组件列表编辑单件”提示，平面与立面图未选中组件时该位置留空。
- 影响文件：src/app.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build、node --check src/app.js 通过；通过 PowerShell here-string 管道交给 node 执行一次性 jsdom 检查，确认源码及离线页面已移除该文案，平面/立面未选中状态留空，立体图提示和选中组件名称正常，无运行异常。未运行完整 npm test、真实浏览器或 Windows 封装，本次仅删除一段界面提示。

## 2026-10-23 · 组件列表拖动排序与 Shift 连续选择

- 变更：左下角组件列表可按住名称上下拖动，显示浮动名称与插入线，松开后一次提交顺序；拖动当前选中项可将列表中选中的同级组件按原相对顺序一起移动。沿用工程 objects 顺序、JSON 与自动暂存，不新增格式字段；一次排序可一次撤销/重做，原位置松开不增加历史。长列表拖到侧栏边缘自动滚动，插入线限制在可见区域；Esc、Ctrl+Z、列表外松开、指针取消、窗口失焦、切换图稿/筛选均取消预览。锁定组件及包含锁定空洞的宿主禁止拖动，宿主携带空洞，空洞只能在同一宿主内排序，保留归属、分组、几何及其他楼层组件。
- 变更：先点击 A，再 Shift 点击 B，按当前列表显示顺序选中两端及中间组件；重复 Shift 点击保留起点并调整范围，Ctrl/Meta+Shift 将范围加入原选择。范围仅使用当前楼层和当前筛选列出的行，包含列出的隐藏/锁定组件，保留列表选择单件的行为。排序后范围按新顺序计算；修饰键点击清除双击计时，避免连选后误触改名，保留双击改名、显示与锁定按钮。同步内置帮助、外部教程和项目模块/验证入口。
- 影响文件：src/component-list.js、src/app.js、src/advanced-interactions.js、src/editor.css、src/help/content.json、tools/build.mjs、package.json、tests/verify-component-list.cjs、tests/browser-component-list.cjs、.codex/project-context.md、.codex/rules/validation.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次截图与报告位于 qa/component-list/。
- 验证：npm run build 成功；使用工作区 Python 执行 tools/build-manual.py 成功。最终构建的 node tests/verify-component-list.cjs、node tests/verify-property-inspector.cjs、node tests/verify-events.cjs 通过，覆盖正反范围与缩减、Ctrl 联合、筛选、整组单件、单项/批量排序、预览不改模型、撤销/重做、无变化历史、校验失败回滚、取消、锁定、宿主空洞、跨楼层、JSON、三视图、曲线标注、改名与图标按钮。
- 验证：node tests/browser-component-list.cjs 在真实 Chrome 中通过 Shift/Ctrl 连选、实际名称拖动、指针捕获、插入线、批量排序、撤销/重做、取消、改名/显隐按钮、宿主空洞及锁定、JSON/自动暂存重载、长列表自动滚动；1440px 与 390px 的深浅主题四种组合均无横向溢出、页面异常或在线请求。已打开复核桌面深色与窄屏浅色拖动截图。首轮浏览器检查在侧栏滚到底后松开于列表外的复制按钮区域，按取消语义未排序；修正测试为滚动后在列表内松开，同时完善可见区插入线边界，再次全部通过。
- 验证：npm test 在首组 tests/verify-v7.cjs:34 的 exportPreview.ready 断言失败；随后通过 PowerShell here-string 管道运行 Node.js spawnSync，依 package.json 顺序单独执行其余 16 组，15 组通过，tests/verify-mesh-export.cjs:44 同样在 exportPreview.ready 失败。已确认 src/editor.html 缺少 export-model-note，而 src/export-preview.js 的 exportControls 仍访问其 hidden 属性；这是本轮开始前已有的独立导出预览问题，未修改该功能，不将全套回归记为通过。
- 验证：node --check 检查组件列表、app、advanced-interactions 与两份新测试通过；node --test tests/changelog-hooks.test.cjs 的 15 项通过。一次性 Node.js 检查通过连选/排序帮助内外同步、构建占位符清除与正式空种子；相关文件 git diff --check 通过。未运行 Windows 封装、桌面程序启动、手机真机操作或 PNG/SVG 实际下载，本次交付源码、教程及离线网页，导出行为未改动。


## 2026-10-23 · 移除工程图稿改名按钮

- 变更：删除“工程图稿”区域的“改名”按钮及其独立改名弹窗、事件和专用样式；复制与删除调整为等宽两列。空间图名称继续通过右侧“图稿设置”修改。同步内置帮助、外部教程和项目上下文，并更新离线网页与现有图稿管理浏览器检查。
- 影响文件：src/editor.html、src/editor.css、src/ui-shell.js、src/app.js、src/help/content.json、tests/browser-document-management.cjs、.codex/project-context.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次截图与报告位于 qa/ui-refine/。
- 验证：使用工作区 Python 执行 tools/build-manual.py、npm run build 成功；node tests/browser-document-management.cjs 在真实 Chrome 中通过按钮/弹窗移除、新增、图稿设置名称编辑、复制/删除与撤销重做、曲线复制、实际 JSON 下载/导入、360px 两列按钮及暂存恢复检查，无页面异常或在线请求；已查看窄屏截图。node tests/verify-property-inspector.cjs 通过。node --check 检查 app、ui-shell 与图稿管理测试通过；相关文件 git diff --check 通过。
- 验证：一次性 Node.js 检查通过构建后改名界面/事件排除、脚本及空工程种子解析、无构建占位符及内外教程同步；首轮检查把 application/json 工程种子当成 JavaScript 解析而失败，按脚本类型区分后通过。未运行完整 npm test、Windows 封装、桌面程序启动或手机真机检查，本次为局部界面删除，已运行相关专项。

## 2026-10-23 · 修正三视图按钮文字偏左

- 变更：平面图、立面图、立体图按钮改用左右对称的内边距，消除文字约 3.84px 的左偏；将原切角预留空间均分至两侧，保留按钮整体宽度。曲线图共用按钮同步居中。
- 设计：沿用地图与区域导航家族、画布视觉锚点及现有中性色/系统黄主题，仅修正高频视图切换控件的文字对齐，保留现有选中和焦点样式。
- 影响文件：src/editor.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次截图与报告位于 qa/view-label-centering/。
- 验证：npm run build 成功。通过 PowerShell here-string 管道交给 Node.js 执行 Playwright/Chrome 专项：修复前实测三个标签均左偏 3.84375px；修复后通过 1440/1024/768/430/390/360px、深浅主题及三种视图共 36 组检查，文字水平偏移小于 0.1px，左右内边距相等，桌面按钮宽度仍为 66px，无页面横向溢出。12 组曲线图标签、键盘焦点与 Enter 切换检查通过，视图切换保持组件数据及撤销历史，无页面异常或在线请求。首轮驱动将程序化 focus 误作键盘焦点而触发焦点外框断言失败，改为真实 Shift+Tab 导航后通过。已打开复核桌面浅色与 390px 深色工具栏截图；视觉、响应式（Chrome 模拟）和交互 verified。未运行完整 npm test、Windows 封装、桌面程序启动或手机真机检查，本次仅调整局部 CSS 并更新离线网页。


## 2026-10-23 · 工程文件保存与 Ctrl+S 快速保存

- 变更：顶部“下载工程”改为“保存工程”，按钮与 Ctrl+S / Command+S 共用文件保存流程。首次保存选择文件位置，本次打开期间后续保存更新同一 JSON；空工程也可保存。工程导入和程序载入后清除旧目标，保存目标不进入工程格式、暂存键或撤销记录；重新启动后首次保存重新选择位置。不支持文件保存接口的浏览器保留下载兼容路径，帮助与按钮提示明确位置由浏览器下载设置决定。
- 变更：快捷键在捕获阶段处理，支持属性输入和行内文字编辑期间先提交再保存；输入法组合、按住重复触发及打开对话框时不误保存，阻止浏览器自身的网页保存。保存中显示按钮状态、合并重叠请求，取消不丢内容；写入失败中止并提示，成功后保留目标供重试/快速保存，旧工程异步完成不关联到新工程。
- 变更：桌面增加隔离 preload 的受限保存 IPC，首次调用系统保存对话框；仅接受主窗口当前主框架的工程 JSON，在目标目录写完临时文件后替换目标，失败清理临时文件。保留 Node 禁用、上下文隔离、沙箱及离线限制。关闭窗口改用独立 autosave 命令，避免未选择保存位置时弹窗；原有自动暂存继续工作。同步内置帮助、快捷键表、外部教程及项目保存/验证说明。
- 影响文件：src/project-saving.js、src/app.js、src/keyboard.js、src/editor.html、src/help/content.json、desktop/main.cjs、desktop/preload.cjs、tools/build.mjs、tests/browser-project-saving.cjs、tests/browser-solid-transform.cjs、tests/browser-document-management.cjs（仅增加下载兼容测试设置，保留工作区其他调整）、tests/desktop-smoke.cjs、README.md、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、.codex/rules/validation.md、dist/index.html、dist/build-report.json。
- 验证：npm run build 成功；使用工作区 Python 执行 tools/build-manual.py 成功。node tests/browser-project-saving.cjs 在最终构建通过真实 Chrome 快捷键、输入/行内中文提交、空工程、目标复用、取消、输入法/重复键/对话框保护、并发去重、写入失败与重试、打开工程重置和异步隔离、有效 JSON 下载兼容；同时通过实际 Electron 启动、隔离 preload/IPC、真实 JSON 写盘与 Ctrl+S 覆盖、失败保护及关闭行为。浏览器文件句柄与系统对话框选路径使用测试替身，未人工操作原生选择器；报告及截图在 qa/project-saving/，已查看保存按钮截图。首轮驱动误取默认第一个组件而非新增文字组件，改为按组件 ID 核对后通过。
- 验证：node tests/verify-world-move.cjs、node tests/verify-solid-transform.cjs、node tests/verify-property-inspector.cjs、node tests/browser-document-management.cjs 在最终构建通过；node tests/browser-solid-transform.cjs 通过真实 W/E/R 与新的 Ctrl+S 文件保存回归。一次性 Node.js 检查通过离线脚本解析、空工程种子、旧“下载工程”文案清除及全部内外帮助同步；node --check 检查新增保存模块、快捷键、桌面主进程/preload 与专项脚本通过，git diff --check 通过。
- 验证：npm test 本次仍在 tests/verify-v7.cjs:34 的 exportPreview.ready 断言失败；已核对 src/export-preview.js 读取页面缺失的 export-model-note 元素，此为任务开始前已记录的独立导出预览问题，未改动该功能，完整回归不记为通过。未运行 Windows 目录版/便携版重新封装，未验证已封装 EXE；本次更新源码、教程与离线网页，桌面保存使用独立配置的 Electron 源码暂存应用实测。
- 验证补充：tests/desktop-smoke.cjs 的 JSON 检查已从 DownloadItem 迁移到原生保存 IPC 入口（测试替代对话框选路径），保留 PNG 下载检查及关闭后的自动暂存恢复；node --check 通过。该已封装 EXE 冒烟脚本未运行，原因是本任务未重新封装程序；等价保存路径已由新增 Electron 专项实测。最终按 Windows CRLF 换行规则执行 Git 空白检查通过。


## 2026-10-23 · Ark UI 界面重构与 v1.1 版本同步

- 变更：按 ark-ui 的 ark / moderate 设计约定重构界面，整理原有多轮叠加的样式，统一为黑白灰工作台、青色状态线和方角控件。覆盖顶部文件命令、工程图稿与楼层、工具与组件列表、视图工具栏、欢迎入口、属性面板、新建/帮助/导出弹窗；欢迎页使用原创技术图解与单层蓝图网格。保留深浅主题、110% 界面比例、三轴输入和既有编辑操作；990px 以下使用底部面板导航，660px 以下重排顶部命令及纵向弹窗；增加可读焦点颜色和减少动态效果处理。
- 变更：页面标题和版本标识改为 v1.1，npm、锁文件根节点及桌面包版本改为 1.1.0，浏览器/桌面的默认工程文件名改为“关卡设计工具箱_工程_v1.1.json”。网页构建输出、桌面封装元数据及发布附件命名读取根 package.json 的版本，更新当前发布说明和项目上下文；现有快捷方式指向的 dist/index.html 已更新。
- 修复：导出弹窗补回脚本依赖的 export-model-note，模型格式显示完整导出范围说明；修复此前已记录的预览无法就绪问题。恢复组件列表原有垂直留白，确保真实指针排序和长列表边缘自动滚动正常。
- 设计与来源：新增 docs/UI设计说明.md，记录官方页面的高层参考模式、原创实现、Saira OFL 字体沿用、信息归属和中等深度校准；未添加官方游戏素材或第三方运行时依赖。
- 影响文件：src/editor.html、src/editor.css、src/project-saving.js、desktop/main.cjs、desktop/package.json、package.json、package-lock.json、tools/build.mjs、tools/package-desktop.mjs、tools/package-release.py、README.md、docs/GitHub发布指南.md、docs/UI设计说明.md、.codex/project-context.md、tests/browser-ark-ui.cjs、tests/desktop-smoke.cjs、tests/browser-world-published-finish.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；npm test 的全部 17 组通过，包括旧工程兼容、模型几何、事件、吸附、三视图变换、属性编辑、列表排序及 PNG/SVG/FBX/OBJ 导出相关回归。node tests/browser-document-management.cjs、node tests/browser-property-inspector.cjs、node tests/browser-component-list.cjs、node tests/browser-tool-selection.cjs、node tests/browser-mesh-export.cjs、node tests/browser-project-saving.cjs 全部通过；覆盖真实 Chrome 编辑、JSON 保存/导入、拖动/自动滚动、实际 PNG/SVG 与 FBX/OBJ 下载及独立读取，以及真实 Electron 源码暂存应用的隔离 IPC、Ctrl+S 和写盘（原生选择路径由测试替身提供）。
- 验证：新增 node tests/browser-ark-ui.cjs 通过 1440/1024/991/990/768/390/360px 深浅主题共 14 组，检查卡片可见/可滚动、横向溢出、文字 AA 对比度、焦点可见性、真实 Tab/Enter、减少动态效果、图稿两种入口、三视图、主题与历史隔离、九项变换字段、窄屏 inert/选工具回画布/编辑选项、帮助和导出。无页面/CSP 异常或在线请求，QA 明确禁止工程暂存写入与删除。证据与同尺寸前后截图在 qa/ark-ui/；已查看桌面、竖屏、深浅主题与导出截图。首轮新驱动在立面图尝试使用禁用的平面工具，改为先切回平面图后通过；首轮组件列表检查暴露行距压缩使滚动余量不足，恢复留白后最终专项通过。
- 验证：node .codex/skills/ark-ui-skill/scripts/audit-ark-ui.mjs src/editor.css 无错误或警告；对 src 全目录审计无错误，唯一警告为静态扫描不能识别运行时生成的组件/帮助 DOM 钩子，已由真实操作回归验证。node --check 检查新浏览器专项及封装脚本通过，工作区 Python ast.parse 检查发布脚本通过；一次性 Node 检查通过版本/锁文件/保存文件名同步、空正式种子及构建占位符清除；git -c core.whitespace=cr-at-eol diff --check 通过。
- 未运行：项目未定义独立 lint 命令；教程内容未修改，未重新生成外部教程；未重新封装 Windows 目录版/便携版或执行已封装 EXE 的 desktop-smoke，当前交付源码与离线网页，桌面保存仅由 Electron 源码暂存应用实测；手机检查使用 Chrome 模拟视口，未使用手机真机。


## 2026-10-23 · 修正楼层操作按钮文字偏左

- 变更：修正“新增楼层 / 复制楼层 / 删除楼层”文字左偏问题。将共用 button-row 操作按钮原有不对称的左右内边距均分，保留总内边距和按钮宽度；属性面板内复用该规则的操作按钮同步居中。
- 影响文件：src/editor.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次浏览器截图和测量报告在 qa/floor-label-centering/。
- 验证：npm run build 成功。通过 PowerShell here-string 管道交给 Node.js 执行一次性 Playwright/Chrome 专项，修改前实测三个标签均左偏 2.75px（左内边距 8.8px、右内边距 14.3px）；修改后通过 1440/1024/991/990/768/430/390/360px 与深浅主题共 16 组检查，左右内边距相等、文字中心偏差小于 0.1px，三个按钮宽度均保持 73.5px，无横向溢出或页面异常。真实点击新增、复制、删除楼层及撤销/重做通过，Tab 焦点顺序和可见焦点正常；切换布局/主题不改变工程与历史。已查看 360px 深色截图，按钮文字居中。git -c core.whitespace=cr-at-eol diff --check -- src/editor.css logs/CHANGELOG.md 通过。
- 未运行：完整 npm test、Windows 封装、已封装 EXE 和手机真机验证；本次仅修正共用按钮水平内边距，已构建离线网页并验证相关真实交互。


## 2026-10-23 · 移除组件空列表提示句号

- 变更：将空组件列表提示“当前范围内没有组件。”改为“当前范围内没有组件”，删除末尾句号。
- 影响文件：src/editor.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 最终成功；首次写入 dist/index.html 时出现 UNKNOWN 文件写入错误，首次产物断言因此未通过，重试构建成功后重新执行断言通过。通过 PowerShell here-string 管道运行一次性 Node.js 检查，源码与离线网页均含无句号文案，且不含原带句号文案；Git 空白检查通过。未运行完整回归、真实浏览器或 Windows 封装，本次仅删除一个标点。

## 2026-10-23 · Endfield 四级极繁工作台重构

- 变更：按 Ark UI 的 endfield / maximal 合约重构启动、空间三视图、曲线、属性、导出和帮助界面。使用灰白竖轨、炭黑停靠区、信号黄切角、双语层级和大型章节编号；启动页采用原创矢量图解与非对称模板。视图、楼层、真实选择驱动标题、取景边界和属性状态；左侧竖轨可键盘定位图稿、工具与组件。底部展示现有工作状态与暂存反馈，跳到画布链接会恢复窄屏画布面板和焦点。界面状态独立于工程、历史与导出。
- 变更：重新编排桌面、短横屏与竖屏；390×844 下两个创建入口均直接可见，991–1250px 且高度不超过 740px 时折叠编辑选项。统一短揭示、视图裁切和控件反馈，减少动态效果时保持静态状态。保留已有约 110% 界面比例、JSON、编辑模型、字体许可与空工程种子；没有新增运行依赖或远程资产。同步内置与外部教程、设计说明和项目上下文。
- 影响文件：src/editor.html、src/editor.css、src/endfield-shell.css、src/ui-shell.js、src/help/content.json、tools/build.mjs、tests/browser-ark-ui.cjs、tests/browser-endfield-workbench.cjs、docs/UI设计说明.md、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。视觉前后对照及本次报告位于 qa/endfield-ui/；属性和实际下载证据更新于 qa/property-inspector/、qa/mesh-export/。
- 验证：npm run build 最终通过，离线页 3,512,809 字节；npm test 全部 17 组通过。首轮发现外壳 data-view 与既有按钮选择器冲突，改用独立 data-workspace-mode 后重新构建并通过整套回归；后续仅去除取景角标的多余边框，最终构建再次通过真实工作台专项。node tests/browser-ark-ui.cjs 通过 14 组宽度/深浅主题、AA 文字对比度、焦点与 Enter、主题/竖轨/工程历史隔离、两种图稿、三视图、属性、导出、帮助及移动面板。node tests/browser-endfield-workbench.cjs 通过 7 组桌面/竖屏/短横屏、390×844 双入口、真实鼠标创建和一次撤销重做、两层小楼三视图与双主题、真实名称输入、竖轨定位、紧凑桌面折叠、跳转链接焦点、减少动态效果、外壳不进入 SVG 和 QA 保存写入/删除抑制；无页面/CSP 异常或在线请求。已逐张查看桌面、390px、844×390、小楼、属性和帮助截图。
- 验证：node tests/browser-property-inspector.cjs 通过真实多选/输入/尺寸/颜色/锁定/历史与 12 组响应式主题；node tests/browser-mesh-export.cjs 通过 PNG/SVG/FBX/OBJ 实际下载、FBX/OBJ 独立读取、三视图/全楼层和窄屏输出。node --check src/ui-shell.js、node --check tests/browser-endfield-workbench.cjs 与 Git 空白检查通过；Node.js/jsdom 离线集成断言通过唯一 ID、空种子、占位符清除、根设计属性和外部教程同步。
- 验证：node .codex/skills/ark-ui-skill/scripts/audit-ark-ui.mjs src 返回 0 errors，保留两项启发式 warnings：运行时生成的组件/属性/帮助节点未出现在静态模板，以及模型/图稿既有颜色字面量较多；相关动态节点由模型回归和 Chrome 操作验证，用户图稿颜色继续独立于界面主题。首次按单个模板/覆盖 CSS 审计时因没有合并共享样式而报缺少响应式/焦点，改为整个 src 目录后完成正确范围审计。npm run manual 因系统 Python 为 Microsoft Store 占位入口失败，使用工作区自带 Python 执行 tools/build-manual.py 成功，生成 8 节及 7 段自包含演示的同步教程；未更改系统 Python 配置。
- 未运行：项目没有独立 lint 命令；未重新封装 Windows 目录版/便携版，未运行已封装 EXE 和手机真机。本次交付源码及离线网页，浏览器检查使用独立 Chrome 上下文。

## 2026-10-23 · 工程图稿新增按钮仅保留加号

- 变更：移除“工程图稿”旁新增按钮的可见“新增”文字，仅保留居中的加号，收为方形信号黄按钮；保留“新增图稿”无障碍名称与悬停提示，点击仍打开新建图稿对话框。
- 影响文件：src/editor.html、src/endfield-shell.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 通过。通过 PowerShell here-string 管道运行一次性 Playwright/Chrome 检查，1440/390px 与深浅主题四组均通过：仅显示加号，名称和提示正确，按钮尺寸不小于 40px，加号水平中心误差小于 0.2px，真实点击可打开并关闭新建图稿对话框，无页面异常；截图位于 qa/add-drawing-plus/。未运行完整 npm test、导出检查和 Windows 封装，本次仅修改按钮文案与局部布局。

## 2026-10-23 · 精简启动页文案与句号

- 变更：按用户确认的“仅启动页”范围，删除引导句“把空间与节奏，变成可玩的关卡。”和标题下的“空间图 / 曲线图”；删除 NEXT LEVEL 后的英文句号，以及启动页属性/图稿设置空态中的中文句号。保留版本号小数点和曲线图编辑状态的类型说明。
- 影响文件：src/editor.html、src/app.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 通过。通过 PowerShell here-string 管道运行一次性 Playwright/Chrome 检查，1440/390px 与深浅主题四组均通过：启动页各面板与设置中无指定文案和中英文句号，版本号小数点保留；真实点击可创建空间图与曲线图，空间图类型副标题隐藏、曲线图编辑副标题正常，无页面异常。截图位于 qa/startup-copy/。Git 空白检查通过。未运行完整 npm test、导出检查、教程重建和 Windows 封装，本次仅调整启动页文案，未修改教程、编辑模型或导出行为。

## 2026-10-23 · 删除启动页底部说明

- 变更：删除启动页底部“从构思到图稿”和“JSON 工程 · PNG / SVG 图稿 · FBX / OBJ 模型”整块区域，清理对应分隔线、间距、动效与响应式样式，并同步设计说明。
- 影响文件：src/editor.html、src/endfield-shell.css、docs/UI设计说明.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 通过。通过 PowerShell here-string 管道运行一次性 Node.js/Playwright/Chrome 检查，构建页面不含两段文字和 welcome-footer 残余样式；1440/390px 下两个创建入口保留、页面无横向溢出，真实点击可创建空间图，无页面异常。Git 空白检查通过。未运行完整 npm test、导出检查或 Windows 封装，本次仅删除启动页说明区及其样式。


## 2026-10-23 · 移除工作台状态行与导航列并精简双语标签

- 变更：移除底部整行“工作状态”、操作消息与工程上下文，以及左侧 LD/ 导航列和对应定位按钮；清理专用样式与事件监听，工作区直接使用释放的宽度与高度。保留隐藏的内部状态节点，既有编辑、保存与暂存流程可继续更新状态而不占据界面空间。
- 变更：将 START、PLAN、ELEVATION、VOLUME、RHYTHM、TOOLS、INSPECTOR、SPACE、CURVE 和启动页品牌小标签中的“/ 中文”后缀移除，只保留英文；主要中文标题、按钮、功能名称及操作说明保留。同步帮助、外部教程、设计说明、项目上下文和既有浏览器专项预期。
- 影响文件：src/editor.html、src/ui-shell.js、src/endfield-shell.css、src/help/content.json、tests/browser-ark-ui.cjs、tests/browser-endfield-workbench.cjs、docs/UI设计说明.md、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,507,787 字节；使用工作区 Python 执行 tools/build-manual.py 成功，生成 8 节与 7 段自包含演示的同步教程。npm test 全部 17 组通过。node tests/browser-ark-ui.cjs 通过 14 组宽度/深浅主题、英文小标签与三视图/曲线标题、区域删除、对比度、键盘、主题历史隔离、属性、导出预览、帮助与窄屏面板检查；node tests/browser-endfield-workbench.cjs 通过 7 组桌面/竖屏/短横屏，确认工作区铺满释放空间、两个入口可达、真实鼠标创建和撤销重做、两层小楼三视图与深浅主题、属性名称编辑、紧凑选项和减少动态效果；均无页面异常或在线请求，QA 禁止工程暂存写入与删除。已查看 1440×900 修改前后与 390×844 修改后截图，未见残留空白栏、遮挡或横向溢出；证据在 qa/shell-simplification/ 和 qa/endfield-ui/。
- 验证：node --check 检查 src/ui-shell.js 及两个浏览器专项通过；一次性 Node.js/jsdom 检查通过唯一 ID、隐藏内部状态节点、英文标签、内外帮助同步、空种子及构建占位符清除；Git 空白检查通过。Ark UI 全 src 审计为 0 errors，保留既有两项启发式 warnings：动态生成节点无法由静态模板扫描识别、模型及图稿包含多种既有颜色；本次未改动这些编辑内容。
- 未运行：项目无独立 lint 命令；未执行实际文件下载专项、Windows 重新封装、已封装 EXE 或手机真机验证。本次改动为工作台外壳与文案，导出预览和模型导出自动回归已通过。


## 2026-10-23 · 删除立体图未选中操作提示

- 变更：删除画布底部“点击组件选中 / 按住右键拖动转动视角”提示及其立体视图判断分支；未选中组件时该处留空，选中组件的名称、墙壁正面状态与缩放控件保持原有行为。
- 影响文件：src/app.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 通过，离线页 3,507,716 字节。通过 PowerShell here-string 管道运行一次性 Node.js/Playwright/Chrome 专项，源码与构建产物均不含指定提示；1440/390px 与深浅主题四组通过未选中提示清空、真实右键拖动转动视角、工程与历史隔离、选中名称显示、真实点击空白取消选择、缩放控件保留、无横向溢出及页面异常。证据在 qa/solid-hint-removal/，已查看桌面浅色截图。首轮专项错误地假设 Esc 会取消组件选择，实际既有行为保留选择；改为真实点击空白取消选择后通过，未修改编辑器的 Esc 行为。Git 空白检查通过。
- 未运行：完整 npm test、实际导出下载、教程重建与 Windows 封装；本次只删除一处常驻提示文案，教程中的操作说明保留。


## 2026-10-23 · 精简启动卡片说明与缺角装饰

- 变更：删除启动页空间图卡片的“平面 / 立面 / 立体”和曲线图卡片的“阶段 / 事件 / 节奏”，清理对应说明文字样式；卡片继续显示空间图、曲线图名称与创建箭头。删除空间图示意 SVG 内部的竖向虚线。
- 变更：移除两张卡片 01、02 右侧延伸的整条右边框，改为真实裁切的短缺角；上沿在缺角处收住，仅在右上角绘制约 13px 范围内的短斜线，缺角区域不响应按钮点击。深浅主题、悬停和键盘焦点沿用原有行为；同步设计说明。
- 影响文件：src/editor.html、src/editor.css、src/endfield-shell.css、docs/UI设计说明.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,507,559 字节。node tests/browser-ark-ui.cjs 通过 14 组宽度/深浅主题、布局、文字对比度、键盘、减少动态效果、创建入口、三视图、属性、导出预览与帮助检查。一次性 Node.js/Playwright/Chrome 专项通过 1440×900、1024×600、844×390、390×844、360×800 与深浅主题共 10 组：说明节点及示意图虚线已移除、无整条右边框、缺角尺寸约 13px 且按钮命中区域正确裁切、无横向溢出或页面异常；真实 Tab 焦点和 Enter 创建曲线图、鼠标创建空间图通过。首轮专项对 innerText 换行作了过严假设，改为检查实际标题节点后通过。已查看桌面卡片修改前后细节与 390px 截图，证据位于 qa/startup-card-refinement/。
- 验证：Ark UI 全 src 审计为 0 errors，保留既有两项启发式 warnings：动态节点不在静态模板中、多种既有模型/图稿颜色字面量。Git 空白检查通过。
- 未运行：完整 npm test、实际导出下载、教程重建、Windows 封装与手机真机；本次仅调整启动页 HTML/CSS、原创示意图与设计说明，未修改编辑模型和教程内容。


## 2026-10-23 · 修正启动标题黄线遮挡文字

- 变更：将“选择你的创作起点”上方黄线从英文标题行内元素的绝对定位装饰，改为中文引导区内独立占位的一行，并与标题保留固定间距，避免字体行高及窄屏排版导致黄线遮挡文字。
- 影响文件：src/endfield-shell.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,507,479 字节。通过 PowerShell here-string 管道执行一次性 Node.js/Playwright/Chrome 专项，1920×1080、1440×900、1280×720、1024×600、844×390、390×844、360×800 与深浅主题共 14 组全部通过：黄线独立参与布局，至中文标题的实测间距均至少 8px，原英文标题绝对定位黄线已移除；无横向溢出，两个入口可见或可滚动到达，390px 下均直接可见，真实创建空间图成功，无页面异常。已查看桌面与 390px 浅色截图，证据在 qa/welcome-accent-spacing/；修改前同尺寸截图沿用上一任务的最终构建截图。
- 验证：Ark UI 全 src 审计为 0 errors，保留既有动态节点静态扫描及模型/图稿颜色字面量两项启发式 warnings；Git 空白检查通过。
- 未运行：完整 npm test、实际导出下载、教程重建、Windows 封装与手机真机，本次仅调整启动页黄线布局与间距。


## 2026-10-23 · 统一启动页图稿设置空状态

- 变更：将启动页“图稿设置”的“先新建一张图稿”改为与“组件属性”完全相同的空状态：使用相同装饰与布局显示“暂无图稿”和“新建或打开图稿”；创建图稿后的设置表单保持原有行为。
- 影响文件：src/app.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 最终成功，离线页 3,507,527 字节；首次构建写入 dist/index.html 遇到 UNKNOWN 文件打开错误，重试成功后才执行检查。通过 PowerShell here-string 管道运行一次性 Node.js/Playwright/Chrome 专项，1440/390px 与深浅主题四组全部通过：真实切换组件属性/图稿设置，空状态 HTML、文字和位置尺寸完全相同，切换不改变工程与历史；创建空间图和曲线图后正常显示设置字段，无页面异常。已查看桌面浅色截图，证据在 qa/startup-inspector-empty/。Git 空白检查通过。
- 未运行：完整 npm test、实际导出下载、教程重建和 Windows 封装；本次仅统一无图稿时的提示与现有空状态样式。


## 2026-10-23 · 标题编号改为当前工程图稿顺序

- 变更：画布标题左侧的大号两位编号改为当前图稿在工程下拉列表中的顺序，空间图与曲线图共用 01、02、03……；切换平面、立面和立体视图保持同一个图稿号。新建、复制、删除、撤销重做、导入及暂存恢复后根据当前工程顺序刷新；空工程继续显示 00。编号仅从已有 documents 派生，不写入工程或增加历史记录。同步内置/外部教程、设计说明与项目上下文。
- 影响文件：src/ui-shell.js、src/help/content.json、tests/browser-ark-ui.cjs、tests/browser-document-management.cjs、docs/UI设计说明.md、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,507,696 字节；使用工作区 Python 执行 tools/build-manual.py 成功，生成 8 节与 7 段自包含演示的同步教程。node tests/browser-document-management.cjs 通过真实 Chrome 新建、名称编辑、复制/删除、撤销重做、跨图稿类型编号、第二张空间图三视图保持 02、删除前序图稿后的编号更新、JSON 实际下载/导入、窄屏操作与暂存重载；node tests/browser-ark-ui.cjs 通过 14 组宽度/深浅主题及既有键盘、布局、模式、属性、预览/帮助检查，新增空工程 00、第一张空间图三视图均 01、第二张曲线图 02 的断言。均无页面异常或在线请求。
- 验证：一次性 Node.js/Playwright/Chrome 专项通过 30 张混合图稿的真实下拉切换，确认 01/02/10/30 正确显示、第一张曲线图为 01、第一张空间图三视图均为 01、空工程恢复 00，切换不改变图稿数据或撤销数量；QA 抑制工程暂存写入与删除。已查看第一张立体图 01 与第二张曲线图 02 的标题截图，证据在 qa/drawing-number/，管理与界面报告在 qa/ui-refine/ 和 qa/endfield-ui/。
- 验证：node --check 检查 src/ui-shell.js 与两个修改的浏览器专项通过；Ark UI 全 src 审计为 0 errors，保留既有动态节点静态扫描及模型/图稿颜色字面量两项启发式 warnings；Git 空白检查通过。
- 未运行：完整 npm test、图像/模型实际导出专项、Windows 封装和手机真机；本次修改为标题编号派生，已执行对应图稿管理和外壳浏览器检查，JSON 下载/导入在管理专项中实测。


## 2026-10-23 · 移除图稿与组件小标题编号前缀

- 变更：将工程图稿的小标题“01 / DRAWINGS”改为“DRAWINGS”，组件的小标题“03 / COMPONENTS”改为“COMPONENTS”，删除这两处固定数字及其斜杠前缀。
- 影响文件：src/editor.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,507,686 字节；通过 PowerShell here-string 管道执行一次性 Node.js/jsdom 检查，源码和构建产物中的两个标题文字准确且均不含原编号前缀；Git 空白检查通过。
- 未运行：完整回归、真实浏览器、导出下载、教程重建与 Windows 封装，本次仅删除两处静态标题前缀。


## 2026-10-23 · 精简楼层高度参考标注格式

- 变更：将立体图和立面图的楼层高度标注由“一层 · 0 单位”改为“一层：0”，中点改为冒号并移除单位后缀；所选平面的高度参考提示同步采用“所选平面：高度”。保持楼层名称转义、原有高度数值精度、参考线显示开关、坐标与工程数据；包含高度参考线的图稿导出同步使用新格式。
- 影响文件：src/view-features.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,507,630 字节；npm test 全部 17 组通过，覆盖旧工程、空间交互、三视图变换、吸附、属性、列表与导出回归。node --check src/view-features.js 和 Git 空白检查通过。
- 验证：通过 PowerShell here-string 管道执行一次性 Node.js/Playwright/Chrome 专项，1440/390px、深浅主题、立面/立体共 8 组通过，楼层显示“一层：0”“二层：320”“地下层：-120.5”，选中偏移平面显示“所选平面：15.75”，工程图稿数据保持一致，无页面异常；真实下载 SVG 并解析验证三个参考标注，PNG 下载与文件签名检查通过，已查看 PNG 成品。证据在 qa/height-reference-labels/。首轮浏览器驱动尝试点击窄屏默认收起的“适应画布”按钮而超时，改为调用已有 fit 命令准备取景后完整专项通过，未修改该折叠行为。
- 未运行：Windows 重新封装、已封装 EXE、手机真机及教程重建；本次仅修改参考标注文本，既有教程没有描述原标签格式。

## 2026-10-23 · 修复启动卡片右侧边框与切角衔接

- 变更：恢复首页空间图卡片的右侧边框，顶端缩短至右上斜角下端，与斜边连续衔接；曲线图卡片同步使用相同边框规则。去掉卡片顶部叠加的 3px 粗线，改为与切角、左右边框一致的 1px 细线，悬停时不再额外生成顶部色条。
- 影响文件：src/endfield-shell.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,507,712 字节；node tests/browser-ark-ui.cjs 通过 14 组视口/主题、对比度、键盘、减少动态效果及入口操作检查；node tests/browser-endfield-workbench.cjs 通过 7 组桌面/竖屏/横屏布局与真实编辑回归。一次性 Playwright/Chrome 检查覆盖 1440/390px、深浅主题、悬停及焦点，无横向溢出或页面错误，已查看修改前后卡片截图，证据在 qa/start-card-edge/；首次截图驱动的通用选择器匹配两个空间图按钮，改用首页卡片内选择器后专项通过。
- 验证：Ark UI 审计无错误，保留动态 DOM 钩子、既有颜色字面量两类历史启发式提醒；Git 空白检查通过。
- 未运行：npm test 全套模型回归、图稿实际下载、教程重建与 Windows 重新封装；本次仅调整首页卡片 CSS 描边，已运行两组相关真实浏览器回归。

## 2026-10-23 · 将空间显示开关并入三视图工具栏

- 变更：将“显示 / 高度参考线 / 楼梯方向箭头”从独立整行移至平面图、立面图、立体图按钮旁边；宽屏同排显示，吸附、背景和适应画布等操作在工具栏内另排一行。窄屏及低矮紧凑窗口保留编辑选项展开/收起，展开后显示开关在同一工具栏内换行，不挤压视图按钮。曲线图继续隐藏空间专用开关，原有开关状态、图稿数据及撤销行为保持一致。
- 影响文件：src/editor.html、src/endfield-shell.css、docs/UI设计说明.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,507,990 字节；node tests/browser-ark-ui.cjs 通过 14 组视口/主题及键盘、对比度、减少动态效果和入口操作检查；node tests/browser-endfield-workbench.cjs 通过 7 组布局与真实编辑回归。
- 验证：一次性 Playwright/Chrome 专项通过 1920/1440/1280/1024/990/768/390/360px、深浅主题共 16 组，确认宽屏开关与视图按钮同排、控件无裁切或横向溢出、紧凑展开和收起可用；真实点击两个复选框，校验高度参考线/楼梯箭头场景输出、图稿字段与一次撤销恢复；验证曲线隐藏开关，无页面异常。已查看 1440px 和 390px 成品截图，证据在 qa/view-display-toolbar/。
- 验证：Ark UI 审计无错误，保留动态 DOM 钩子和既有颜色字面量两类历史启发式提醒；Git 空白检查通过。
- 未运行：npm test 全套模型回归、实际图稿下载、教程重建及 Windows 重新封装；本次仅调整工具栏结构与样式，显示开关逻辑未改，现有教程对紧凑窗口展开显示设置的说明仍然适用。

## 2026-10-23 · 移除楼层标题的固定编号

- 变更：将楼层小标题“02 / FLOORS”改为“FLOORS”，移除固定编号与斜杠，与工程图稿和组件标题一致。
- 影响文件：src/editor.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；通过一次性 Node.js/jsdom 检查源码和构建产物，楼层小标题均为 FLOORS 且页面不含“02 / FLOORS”；Git 空白检查通过。
- 未运行：完整回归、真实浏览器、导出下载、教程重建与 Windows 封装；本次仅删除一处静态标题前缀。

## 2026-10-23 · 移除启动卡片缺角斜边描线

- 变更：移除首页空间图及曲线图卡片右上缺角斜边上的细描线，保留缺角轮廓、上边框及从斜角下端开始的右侧边框；悬停时也不再绘制斜边线。
- 影响文件：src/endfield-shell.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,507,796 字节；一次性 Playwright/Chrome 检查通过 1440/390px、深浅主题共 4 组，保存并查看卡片截图，确认斜边不描线且右边框保留，另检查悬停截图和真实点击创建空间图，无横向溢出或页面错误。前后对比截图通过在隔离浏览器临时恢复旧描线规则生成，证据在 qa/start-card-no-diagonal/。
- 验证：Ark UI 审计无错误，保留动态 DOM 钩子与既有颜色字面量两类历史启发式提醒；Git 空白检查通过。
- 未运行：完整回归、实际图稿下载、教程重建及 Windows 封装；本次仅移除一层卡片装饰描线。

## 2026-10-23 · 统一首页卡片高度并保留错位

- 变更：将首页空间图卡片下边缘上移至与曲线图卡片等高，宽屏下两张卡片顶部位置、曲线图下边缘及原有上下错位保持不变；使用同一错位间距控制空间图下留白和曲线图上留白，紧凑单列及短横屏布局取消该留白，保留原有堆叠和对齐方式。
- 影响文件：src/endfield-shell.css、docs/UI设计说明.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,508,101 字节；一次性 Playwright/Chrome 专项通过 1920/1440/1280/1024/768/844/390/360px、深浅主题共 16 组，实测两张卡片等高，1440px 与修改前尺寸比较确认两张卡片顶部和曲线图下边缘未变、空间图下边缘上移约 26.4px，宽屏上下错位相等，紧凑布局无额外间距或裁切；真实操作创建空间图和曲线图通过，无页面异常或横向溢出。已查看桌面与竖屏截图，证据在 qa/start-card-equal-height/。
- 验证：node tests/browser-endfield-workbench.cjs 通过 7 组布局及真实编辑回归；Ark UI 审计无错误，保留动态 DOM 钩子和既有颜色字面量两类历史启发式提醒；Git 空白检查通过。
- 未运行：完整模型回归、实际图稿下载、教程重建及 Windows 封装；本次仅调整首页卡片布局间距，已进行相关真实浏览器验证。

## 2026-10-23 · 将全部画布选项压为单行工具栏

- 变更：移除“显示”及其分隔线，将三视图、参考线与箭头、吸附、网格、背景和适应画布等操作保持在同一行；立面范围与侧向选择、创建形状也并入该工具栏，不再额外占行。所有尺寸均不折叠选项，空间不足时仅工具栏内部横向滚动，键盘聚焦自动滚动到控件，保留完整标签和原有选项/撤销行为。1440×1000 下工具栏由约 115.2px 降为 64.6px，释放约 50.6px 给编辑画布。
- 变更：移除旧“编辑选项”展开按钮及其事件/CSS；同步内置帮助、外部使用说明、界面设计说明、项目上下文和相关浏览器检查，新增可复用单行工具栏浏览器验证。
- 影响文件：src/editor.html、src/editor.css、src/endfield-shell.css、src/ui-shell.js、src/help/content.json、docs/使用说明.md、docs/使用说明.html、docs/UI设计说明.md、.codex/project-context.md、tests/browser-toolbar.cjs、tests/browser-ark-ui.cjs、tests/browser-endfield-workbench.cjs、tests/browser-ui-shell.cjs、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：通过本机实际 Python 执行 tools/build-manual.py 成功，生成 8 节同步教程与 7 段离线媒体；npm run build 成功，离线页 3,506,653 字节；npm test 全部 17 组通过。node tests/browser-ark-ui.cjs 与 node tests/browser-endfield-workbench.cjs 通过既有 14 组视口/主题、7 组布局及真实编辑、导出预览、帮助、键盘与减少动态效果检查。
- 验证：node tests/browser-toolbar.cjs 通过 10 种窗口、深浅主题、平面/立面/立体共 60 组，检查全部选项同排、横向滚动不扩张页面、键盘 Tab/Enter 自动显示末尾操作、真实参考线/箭头开关与撤销、创建形状不增加行高、曲线隐藏空间开关、触屏滚动后点击末尾操作；无页面错误或网络请求。已查看桌面、竖屏和创建选项截图，证据在 qa/single-row-toolbar/。首轮创建形状检查使用 selectOption 未先聚焦，未触发浏览器自动滚动；驱动改为真实聚焦并按 ArrowDown 后完整专项通过，应用未为此改动。
- 验证：内置与外部教程内容同步检查、node --check src/ui-shell.js、node --check tests/browser-toolbar.cjs 及 Git 空白检查通过；Ark UI 审计无错误，保留动态 DOM 钩子和既有颜色字面量两类历史启发式提醒。
- 检查限制：node tests/browser-ui-shell.cjs 在后段既有的顶栏按钮触控尺寸断言失败，撤销/重做按钮约 39.6×39.6px、主题按钮宽约 39.6px，低于该测试要求的 44px；本次未修改这些按钮样式，不将该综合检查计为通过。该测试此前的布局、编辑及 PNG/SVG 下载阶段已执行；本次工具栏触屏访问由专项独立通过。
- 未运行：Windows 重新封装、已封装 EXE 与手机真机；本次交付为重新构建的离线网页。

## 2026-10-23 · 统一楼层小标题的斜杠装饰

- 变更：为 FLOORS 补上与 DRAWINGS、TOOLS、COMPONENTS 一致的“//”前缀，复用同一 CSS 规则，确保颜色、间距及字体统一，不恢复已移除的数字编号。
- 影响文件：src/endfield-shell.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,506,685 字节；一次性 Playwright/Chrome 检查通过 1440/390px、深浅主题共 4 组，比较四个左栏小标题伪元素的内容、颜色、间距和字体，完全一致，无页面错误或横向溢出；已查看楼层标题成品截图，证据在 qa/floor-heading-prefix/。Ark UI 审计无错误，保留动态 DOM 钩子与既有颜色字面量两类历史启发式提醒；Git 空白检查通过。
- 未运行：完整回归、图稿导出、教程重建与 Windows 封装；本次仅将楼层标题加入既有的共享装饰规则。

## 2026-10-23 · 常用工具栏靠右与立面上下文靠左

- 变更：保留三视图切换在左侧，将立面方向、立面显示范围等额外选项移动到三视图之后的左侧区域；创建形状上下文也放入左侧。参考线、楼梯箭头、吸附、网格、背景和适应取景等常用工具选项统一靠右，曲线图隐藏空间开关后常用工具仍靠右。继续保持单行与横向滚动，不增加画布上方占用高度。
- 变更：修复窄屏控件部分可见时浏览器原生聚焦不滚动的问题，聚焦工具栏内控件后仅调整工具栏自身的横向滚动，让控件和焦点完整显示；不改变图稿与撤销记录。同步界面设计说明，并增加宽屏左右分组几何检查。
- 影响文件：src/editor.html、src/endfield-shell.css、src/ui-shell.js、docs/UI设计说明.md、tests/browser-toolbar.cjs、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：最终 npm run build 成功，离线页 3,507,892 字节；node tests/browser-toolbar.cjs 通过 2560px 宽屏的三个视图左右对齐检查及 10 种窗口、深浅主题、三视图共 60 组布局，键盘聚焦、触控、开关撤销、创建形状和曲线访问通过，桌面画布相对双行基线继续增加约 50.6px，无页面异常与网络请求。首轮专项发现新位置的创建形状下拉框聚焦后右侧仍被裁切约 20px，已通过 focusin 处理修复后完整重跑通过。
- 验证：node tests/browser-ark-ui.cjs、node tests/browser-endfield-workbench.cjs 在最终构建上通过，覆盖 14 组主题/视口、7 组布局及真实编辑、键盘、帮助、预览和减少动态效果。一次性 Playwright/Chrome 检查通过立面侧向切换、当前楼层范围及曲线工具栏右对齐；已查看相同视口修改前后的平面/立面工具栏及最终窄屏聚焦截图，证据在 qa/toolbar-alignment/、qa/single-row-toolbar/。
- 验证：node --check src/ui-shell.js、node --check tests/browser-toolbar.cjs、Git 空白检查通过；Ark UI 审计无错误，保留动态 DOM 钩子和既有颜色字面量两类历史启发式提醒。
- 未运行：npm test 全套模型回归、browser-ui-shell.cjs 综合检查、实际图稿下载、教程重建及 Windows 封装；本次调整工具栏布局与焦点滚动，已完成对应真实浏览器回归，既有帮助对单行及聚焦自动滚动的说明仍适用。

## 2026-10-23 · 对齐组件栏图标与名称

- 变更：将左下角组件栏的类型图标与名称分成独立元素，为图标设置固定宽度并居中，使不同符号宽度不再影响同级名称的起点；名称保留单行省略显示，空洞保留子级缩进，选择、双击改名、拖动排序和显示/锁定按钮沿用既有行为。
- 影响文件：src/app.js、src/editor.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,507,470 字节；node tests/verify-component-list.cjs 通过；node tests/browser-component-list.cjs 单独运行通过真实选择、排序、取消、改名、显示/锁定、自动滚动及深浅主题/窄屏检查。首轮与其他检查并行运行时，长列表自动滚动后的排序断言失败，未改代码单独重跑通过；另在隔离页面临时恢复旧列表结构与布局进行对照，该浏览器回归也通过。
- 验证：一次性 Node.js/Playwright/Chrome 专项覆盖 1440/390px、深浅主题共 4 组和全部 9 类组件，确认同级名称起点一致、图标占位等宽、空洞缩进保留、无横向溢出或页面异常；长名称与分组标记、点击图标选择、双击名称改名、显示按钮及空洞筛选通过。已查看桌面浅色和窄屏深色截图；修改前名称起点相差约 6.52px，修改后差值为 0，证据在 qa/component-icon-alignment/。Git 空白检查通过。
- 未运行：npm test 全套模型回归、图稿实际导出、教程重建与 Windows 重新封装；本次仅调整组件栏标记结构及布局，已运行相关列表与真实浏览器检查。

## 2026-10-23 · 默认开启网格吸附

- 变更：应用启动时默认勾选“网格吸附”，新建图稿沿用当前开关；用户手动关闭后，切换三视图、创建或切换图稿、导入工程均保留关闭状态，重新打开或刷新应用恢复默认开启。网格显示仍独立控制，不批量修改已有组件几何。
- 变更：同步内置帮助、外部使用说明及项目上下文，在既有浏览器网格检查中增加启动和新建图稿默认勾选断言。
- 影响文件：src/editor.html、src/help/content.json、docs/使用说明.md、docs/使用说明.html、.codex/project-context.md、tests/browser-grid-snapping.cjs、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：通过实际 Python 执行 tools/build-manual.py 成功，生成 8 节同步教程及 7 段离线媒体；npm run build 成功，离线页 3,507,945 字节；node tests/verify-grid-snapping.cjs 通过网格创建、移动、尺寸、历史/取消、JSON 与曲线隔离回归。Git 空白检查通过。
- 验证：一次性 Playwright/Chrome 专项通过启动、新建、刷新默认开启，手动关闭后切换三视图、创建曲线和空间图稿、切换图稿、导入工程均不重置开关；检查已有组件几何未改变、网格显示独立，无页面异常，证据在 qa/grid-default/report.json。
- 检查限制：node tests/browser-grid-snapping.cjs 的新增默认状态断言及前段真实绘制、移动、二维尺寸步骤通过，但在第 30 行立体尺寸拖动后“几何必须改变”的断言失败；单独重跑仍失败。隔离副本恢复修改前未勾选状态及原测试显式勾选流程后，同一步骤也失败，确认为当前工作区原有回归问题，本次不将该综合浏览器检查计为通过。
- 未运行：npm test 全套回归、实际导出下载及 Windows 重新封装；本次只调整启动默认值，已完成对应模型与真实浏览器专项检查。

## 2026-10-23 · 将平面创建工具拆为矩形与圆形

- 变更：左侧原“平面”入口拆为独立的“矩形”和“圆形”按钮，使用对应图标与独立选中状态；P 继续选择矩形，Shift 创建正方形，圆形工具拖出椭圆、Shift 创建正圆。矩形和圆形不再显示顶部形状下拉框，空洞保留独立的矩形/椭圆选择。
- 变更：两个工具共用原有平面模型，保留颜色分配、网格/组件吸附、连续创建、预览、取消、单击退出及一次操作一次撤销；圆形仍以 plane + ellipse 保存，兼容既有工程和导出。同步状态提示、悬停说明、内置帮助及外部教程；窄屏点击任一工具后返回画布。
- 影响文件：src/editor.html、src/app.js、src/advanced-interactions.js、src/interactions.js、src/move-snapping.js、src/usage-help.js、src/help/content.json、docs/使用说明.md、docs/使用说明.html、tests/verify-spatial-update.cjs、tests/verify-grid-snapping.cjs、tests/verify-v7.cjs、tests/verify-v9.cjs、tests/verify-v10.cjs、tests/verify-world-move.cjs、tests/browser-ellipse-placement.cjs、tests/browser-toolbar.cjs、tests/browser-world-move.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；使用本机实际 Python 执行 tools/build-manual.py 成功，内置/外部教程同步及构建占位符检查通过；node --check 检查本次应用入口、交互与浏览器专项脚本通过；Git 空白检查通过。最终构建包含工作区同期更新，检查所有顶层源码均早于构建产物。
- 验证：node tests/verify-spatial-update.cjs 通过新增的独立工具创建、形状互不串用、空洞形状保留、撤销/重做、指针取消、切换工具取消、右键/Esc 退出、P 与视图限制检查；最终 npm test 全部 17 组通过。首轮新增键盘检查错误地将事件派发到 document，已修正为画布；后续全套回归遇到工作区同期改为默认开启网格，已让 verify-v9/v10 的自由绘制/组件边吸附用例显式关闭网格，保留原有断言后完整重跑通过，未改变应用默认设置。
- 验证：node tests/browser-ellipse-placement.cjs 通过真实 Chrome 矩形/圆形按钮及激活状态、圆形后切回矩形、P、网格开关下椭圆/正圆首帧轮廓与命中、撤销/重做、JSON 恢复及 390px 深浅主题工具入口检查；已查看桌面正圆与窄屏深色截图，证据在 qa/ellipse-placement/。node tests/browser-toolbar.cjs 通过 60 组视口/主题/视图及键盘、触屏、开关撤销和空洞形状选项检查，证据在 qa/single-row-toolbar/；均无页面错误或在线请求。
- 未运行：Windows 重新封装、已封装 EXE、手机真机及实际 PNG/SVG 下载；本次交付为离线网页与教程更新，三维模型文件由自动回归生成并校验。

## 2026-10-23 · 为圆形工具设置 C 快捷键

- 变更：在画布按 C 选择圆形工具，兼容大小写及既有物理按键处理；左侧圆形按钮显示 C。Ctrl/Command+C 继续复制，Alt+C、属性输入和输入法组合输入不会误切换工具。同步创建教程和 P/C 快捷键说明。
- 影响文件：src/keyboard.js、src/editor.html、src/help/content.json、docs/使用说明.md、docs/使用说明.html、tests/verify-v10.cjs、tests/browser-ellipse-placement.cjs、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：使用本机实际 Python 执行 tools/build-manual.py 成功；npm run build 成功，离线页 3,506,812 字节。node tests/verify-v10.cjs 通过新增的 C/Shift+C、物理按键及缺省 code、Ctrl/Command+C 复制、Alt+C、属性输入和输入法保护检查，以及该组既有回归；node tests/browser-ellipse-placement.cjs 通过真实 Chrome 的 C/Shift+C、按钮激活、Ctrl+C 复制和属性输入隔离，并通过圆形/椭圆创建、撤销/重做、JSON 和窄屏深浅主题检查，无页面错误或在线请求，证据在 qa/ellipse-placement/。
- 验证：按钮标注及内置/外部教程同步检查、node --check src/keyboard.js、node --check tests/verify-v10.cjs、node --check tests/browser-ellipse-placement.cjs、Git 空白检查通过。
- 未运行：npm test 全套回归、实际图片下载和 Windows 重新封装；本次只增加快捷键映射与标注，已运行对应键盘与真实浏览器回归。

## 2026-10-23 · 移除画布四周的装饰断线

- 变更：删除画布外壳的装饰取景框，包括上下刻度短线、左右边线及四角短线；平面、立面、立体与曲线图在深浅主题、宽窄窗口和选中状态下均不再绘制这些装饰。移除对应 HTML、状态及响应式 CSS，同步界面设计说明。
- 影响文件：src/editor.html、src/endfield-shell.css、docs/UI设计说明.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 3,506,727 字节；node tests/browser-endfield-workbench.cjs 通过 7 组桌面/竖屏/短横屏布局、真实指针创建与撤销重做、三视图/深浅主题、属性编辑、紧凑工具栏、帮助及导出外壳隔离检查。
- 验证：一次性 Node.js/Playwright/Chrome 专项通过 1440/390px、深浅主题、空间三视图及曲线图共 16 组，确认装饰框无残留、无横向溢出、页面异常或网络请求；选中组件后 SVG 图稿、工程数据与撤销计数保持一致。已查看修改前后平面图、窄屏深色立体图及曲线图截图，证据在 qa/canvas-frame-removal/。源码与构建产物均无 stage-frame 残留。
- 未运行：npm test 全套模型回归、实际导出文件下载、教程重建与 Windows 重新封装；本次仅移除界面装饰层，编辑及导出逻辑未改，既有使用教程没有描述该装饰。

## 2026-10-23 · 更换终末地工作台中文字体

- 变更：中文界面改用与思源黑体同源的 Noto Sans SC 可变字体，以方正字面、清晰直线和真实粗字重匹配现有终末地工业工作台。标题、按钮、属性及内置帮助共用新的中文字体；保留 Saira 英文标签与编号，微软雅黑、苹方等系统字体作为中文缺字回退。画布、图内文字编辑及图稿导出保留原字体，既有图稿排版不变。
- 变更：加入 1,976,648 字节的本地 WOFF2 子集，覆盖 GB2312、现有界面文案与常用标点，共 7,744 个 Unicode 字符，保留 100–900 连续字重；字体及完整 OFL 许可随构建嵌入离线单页。记录上游版本、来源、校验值和子集处理方式，日常构建无需新依赖或在线资源。
- 影响文件：src/editor.css、src/fonts/NotoSansSC-UI.woff2、src/fonts/NotoSansSC-OFL.txt、src/fonts/README.md、tools/build.mjs、THIRD_PARTY_NOTICES.md、.codex/project-context.md、docs/UI设计说明.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线单页 6,146,913 字节；npm test 全部 17 组回归通过；node tests/browser-endfield-workbench.cjs 通过 7 组桌面/竖屏/短横屏布局、真实绘制及撤销重做、空间三视图、深浅主题、属性、帮助与外壳导出隔离检查。
- 验证：一次性 Node.js/Playwright/Chrome 专项通过 1440/768/430/390/360px 与深浅主题共 10 组布局，Chrome 实际字形来源确认中文标题、按钮和帮助使用嵌入的 Noto Sans SC，英文使用 Saira，生僻字“龘”回退到系统字体；工程内容、撤销计数和图稿字体保持不变，无页面错误或在线请求。首次字形断言未包含上游字体内部名称的 Thin 后缀，按 Chrome 实际报告修正检查后通过；粗标题实际使用 ExtraBold。已查看桌面修改前后、390px 深色及帮助正文截图，证据在 qa/chinese-fonts/ 和 qa/endfield-ui/。
- 验证：fontTools 检查现有 src/ 文案中文无缺字、字重轴保留 100–900；离线字体嵌入、无残留占位符、完整 OFL 声明及 WOFF2 校验值检查通过；node --check tools/build.mjs 与本次文本文件 Git 空白检查通过。
- 未运行：真实 PNG/SVG 下载、手机真机、外部教程重建和 Windows 重新封装；本次仅调整界面字体及离线资源接入，未改变图稿渲染、用户操作步骤或桌面逻辑。

## 2026-10-23 · 删除保存快捷键后的括号提示

- 变更：删除保存快捷键后的“（首次选择位置，之后快速保存）”，保留 Ctrl＋S / Command＋S；同步 README、内置帮助、外部使用说明与离线网页。
- 影响文件：README.md、src/help/content.json、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：使用本机实际 Python 执行 tools/build-manual.py 成功；npm run build 成功，离线页 6,146,425 字节。一次性 Node.js/jsdom 检查确认上述五份内容及产物均不含指定括号提示，内置与外部 HTML 的保存快捷键均保留为 Ctrl＋S / Command＋S。
- 检查限制：Git 空白检查发现 dist/index.html 内嵌字体许可的既有行尾空格，对应 src/fonts/NotoSansSC-OFL.txt 原文；未改动许可证。
- 未运行：完整应用回归、真实浏览器操作、实际图稿导出与 Windows 重新封装；本次仅删除提示文字。

## 2026-10-23 · 移除属性与设置标题旁的箭头

- 变更：删除右侧“属性与设置”标题旁的装饰箭头，以及其基础、选中和曲线模式样式；保留标题、选中时的底边强调色及组件属性/图稿设置切换，同步界面设计说明。
- 影响文件：src/editor.html、src/editor.css、src/endfield-shell.css、docs/UI设计说明.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 6,146,470 字节；node tests/browser-endfield-workbench.cjs 通过 7 组布局、真实创建与撤销重做、三视图/深浅主题、属性编辑、紧凑工具栏、帮助和导出外壳隔离检查。
- 验证：一次性 Node.js/Playwright/Chrome 专项通过 1440/390px、深浅主题、选中空间组件及曲线图共 8 组，确认箭头无残留、标题布局正常、无横向溢出、页面异常或网络请求；两个属性标签均可切换，工程数据和撤销计数不变。已查看桌面浅色空间图及窄屏深色曲线图标题截图，证据在 qa/inspector-arrow-removal/。源码与构建产物无 inspector-mark 残留；本次相关文件 Git 空白检查通过。
- 未运行：npm test 全套模型回归、实际导出文件下载、教程重建和 Windows 重新封装；本次仅删除标题装饰与对应样式，既有使用教程未描述该箭头。

## 2026-10-23 · 缩小显示与隐藏圆点

- 变更：缩小组件列表和楼层列表的显示／隐藏圆点，分别以原尺寸的 65% 和 55% 显示，使两处圆点统一约为 8px；保留实心／空心状态、原按钮排版与完整点击范围。使用独立标记只缩放圆点，不缩放按钮、锁定图标或组件类型图标。
- 影响文件：src/app.js、src/editor.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线页 6,146,643 字节；node tests/verify-component-list.cjs 通过列表选择、排序、历史、取消、锁定、宿主空洞及图标操作回归；node --check src/app.js 通过。
- 验证：一次性 Node.js/Playwright/Chrome 专项通过 1440/390px、深浅主题共 4 组，圆点显示宽度约 7.87px；在各组布局中临时恢复原始按钮标记对照，按钮宽高完全一致。真实点击圆点与按钮边缘、Enter 激活及组件可见性撤销／重做通过，无横向溢出、页面异常或网络请求；已查看桌面浅色和窄屏深色截图，证据在 qa/visibility-dots/。
- 检查限制：包含 dist/index.html 的 Git 空白检查报告内嵌字体许可的既有行尾空格，来源为 src/fonts/NotoSansSC-OFL.txt 原文，未修改许可证；本次源文件和日志的空白检查通过。
- 未运行：npm test 全套模型回归、实际图稿导出、教程重建和 Windows 重新封装；本次只调整可见性圆点的显示尺寸，操作含义保持一致。

## 2026-10-26 · 修复平面图与立面图角点尺寸被强制等比缩放

- 变更：平面图、立面图的“大小”（R）角点拖动改为分别调整两个可见的本地尺寸，单向拖动只改对应尺寸；矩形与实体包围框保持对角点固定。覆盖平面、椭圆、墙壁、楼梯、爬梯、旋转楼梯立面和独立空洞，保留宿主带动空洞及三视图共用几何。按住 Shift 可等比缩放，拖动中松开可恢复独立调整；圆弧和旋转楼梯的圆形约束保留。
- 变更：组件边吸附沿实际角点拖动方向求解，不再把单轴拖动转换成双轴等比缩放；网格仅取整发生变化的尺寸。Shift 等比且开启网格时，以较长的所改尺寸取整格，其余尺寸保留原比例。沿用 Ctrl/Command 暂停吸附、一次拖动一次撤销、Esc/指针取消/切换工具与视图恢复原状态的流程。同步状态提示、工具说明、内置与外部教程，将新增专项接入 npm test 及验证规则。
- 影响文件：src/interactions.js、src/transform-snapping.js、src/grid-snapping.js、src/app.js、src/usage-help.js、src/help/content.json、package.json、tests/verify-orthographic-size.cjs、tests/browser-orthographic-size.cjs、.codex/project-context.md、.codex/rules/validation.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：新增 node tests/verify-orthographic-size.cjs 在修复前构建上按预期复现单轴角点拖动被等比缩放的失败；重新构建后专项通过所有角点方向、旋转/倾斜面、实体与空洞/非单位 cut 坐标、Shift 动态切换、网格/Ctrl/组件吸附、固定点、撤销重做/取消、JSON 和三视图检查。node tests/verify-transform-snapping.cjs 通过；最终 npm test 全部 18 组回归通过。
- 验证：使用本机运行时 Python 执行 tools/build-manual.py 成功，同步 8 节教程和 7 段离线媒体；npm run build 成功，离线页 6,147,812 字节。node --check 检查本次交互、吸附、应用入口及两个新增专项脚本通过；本次源码、配置与日志的 Git 空白检查通过。
- 验证：node tests/browser-orthographic-size.cjs 最终通过真实 Chrome 平面/立面及网格开关共 4 组鼠标检查，验证横向与纵向角点独立尺寸、Ctrl、Shift、一次历史、撤销重做、Esc、宿主空洞有效性、三视图与 JSON 同步；无页面异常或网络请求。首轮脚本因重复选行触发重命名、连续放大后角点超出画布及网格半格浮点临界值而失败，调整测试选取、预留取景范围及非临界拖动量后重跑通过，未放宽尺寸断言。已查看平面自由尺寸、立面网格尺寸截图，证据在 qa/orthographic-size/。
- 未运行：实际 PNG/SVG 下载、窄屏/手机真机及 Windows 重新封装；本次交付源码和离线网页，自动回归已检查 SVG 不含编辑手柄及 FBX/OBJ 文件读取。

## 2026-10-26 · 顶点编辑改为终末地工业定位节点

- 变更：组件顶点由蓝色圆点改为骨白切角方形、炭黑描边和中心定位点，悬停及当前顶点使用信号黄，当前顶点额外显示对角角标。边中点改为较轻的菱形加号，区分移动顶点与插入顶点；路线的直接节点沿用同套样式。按画布横纵比例分别换算，缩放及窗口变化时保持固定屏幕尺寸，顶点和中点均提供直径 20px 的透明命中区，顶点优先于重叠中点命中。使用骨白隔离线适应深浅图稿及组件填色，保留原有编辑、取消及一次操作一次历史的流程。
- 影响文件：src/app.js、src/interactions.js、src/editor.css、tests/browser-vertex-handles.cjs、docs/UI设计说明.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线单页 6,149,223 字节；npm test 全部 18 组回归通过。node --check 检查 src/app.js、src/interactions.js 和 tests/browser-vertex-handles.cjs 通过；本次源码、设计说明、浏览器专项及日志的 Git 空白检查通过。
- 验证：node tests/browser-vertex-handles.cjs 通过真实 Chrome 的 23 项检查，包含 1440/390px、深浅界面及黑白画布共 8 组布局，平面/椭圆/墙壁/空洞/楼梯/旋转楼梯及三视图路线共 13 组节点命中，平面和路线 2 组真实拖动、插入、删除、撤销重做及 Esc 取消；同时检查悬停、选中角标、透明边缘命中、缩放尺寸、无横向溢出及 SVG 不含编辑手柄，无页面异常或在线请求。已查看桌面浅色、窄屏深色及节点局部截图，证据在 qa/vertex-handles/。首轮专项在撤销重做后未重新选择组件而等待节点超时，已按现有撤销会清空选择的行为修正测试并重跑通过，未改变应用历史语义。
- 未运行：实际 PNG/SVG 下载、手机真机及 Windows 重新封装；本次更新源码与离线网页，导出隔离已通过实际浏览器生成的 SVG 和既有自动回归检查。
- 检查范围：完整 npm test 结果针对本次 6,149,223 字节的顶点样式构建；验证期间工作区出现切割功能相关的同期源码与构建更新，已在同期重新生成的网页上再次运行 node tests/browser-vertex-handles.cjs，23 项顶点专项仍全部通过。切割功能自身不在本次改动和验证结论内。

## 2026-10-26 · 以逐点切割替换空洞工具

- 变更：工具栏原“空洞”按钮替换为“切割”（O）。先选中一个未锁定、可见的平面（含圆形）或墙壁，鼠标变为剪刀；在组件内部或边缘连续取点，显示折线、首点和悬停预览，并吸附组件边缘。点击首点闭合、边到边贯穿或折线形成可分区域时，自动拆分为两个或多个独立组件，保留全部材料并选中结果；拆分组件不沿用原编组，可分别移动和编辑。支持平面、墙面、墙体占地及立体图中对应的可见正面/背面，侧向无可见面积、楼梯/文字/路线、多选或锁定时禁用。Backspace/Delete 退一个点，Esc/右键/指针取消/切换工具、视图、图稿或组件取消未完成切割；整次切割一次撤销/重做。
- 变更：新增材料平面图细分，处理凹轮廓、折线交叉、多个分区及原有开口。闭合切割的外块将内部轮廓保存在自身 cutouts 中，不额外增加组件列表条目；旧版宿主空洞继续兼容。内轮廓随宿主尺寸、移动、复制、旋转、楼层、JSON 与三视图保持一致，并复用 PNG/SVG/FBX/OBJ 几何；隐藏开口在可归属时保留，切割跨越隐藏开口时拒绝并回滚。墙体占地允许三点以上多边形，面积/体积校验防止丢失材料。切割预览不进入导出，内轮廓也不作为独立空洞参与画布命中。
- 变更：同步工具提示、内置及外部说明，使用真实 Chrome 切割和独立移动过程替换旧打洞 GIF 与封面；新增模型及浏览器专项，将切割回归接入 npm test，更新构建拼装清单和项目验证入口。
- 影响文件：src/cutting-geometry.js、src/cutting.js、src/app.js、src/interactions.js、src/advanced-interactions.js、src/curved-geometry.js、src/render.js、src/keyboard.js、src/editor.html、src/usage-help.js、src/help/content.json、src/help/build.gif、src/help/build.png、tools/build.mjs、package.json、tests/verify-cutting.cjs、tests/browser-cutting.cjs、tests/verify-spatial-update.cjs、.codex/project-context.md、.codex/rules/validation.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。保留工作区同期顶点样式修改。
- 验证：npm run build 成功；最终离线网页 6,990,505 字节，正式种子仍为空工程。使用本机 bundled Python 执行 tools/build-manual.py 成功，输出 8 节说明与 7 段自包含媒体。npm test 全部 19 组通过；最终可见正面/背面取点投影调整后，重新构建并运行 node tests/verify-cutting.cjs 和 node tests/browser-cutting.cjs 均通过。
- 验证：切割专项覆盖闭合/贯穿/交叉多块、凹形三块、开口分割和再次切割、圆形及正反面、面积/体积守恒、隐藏开口保留与失败回滚、组件独立选择/尺寸/复制、跨图稿内轮廓 ID、JSON、撤销重做、取消和工具限制；FBX/OBJ 自动回归保留独立 Three.js 读取检查。
- 验证：真实 Chrome 检查剪刀指针、边缘与首点吸附、逐点预览、闭合后独立拖移、凹形一次三块、墙体立面、历史与四种取消方式、390px 工具访问；实际下载 PNG/SVG/OBJ/FBX，无页面异常或在线请求。独立 Three.js 读取本次两个模型下载文件，各为 2 个网格、64 个三角面，总体积约 4,200,000，与原组件一致；Pillow 检查 1200×800 PNG 的切口为白色、内外材料颜色一致，教程 GIF 为 960px 宽、8 个有效帧。已查看闭合预览、切下组件移动、三块拆分及窄屏截图，证据在 qa/cutting/。首轮像素采样落在网格线上，改取非网格点后通过，未调整图像输出。
- 验证：node --check 检查新增两个源码模块和两个专项脚本通过；本次源码、构建清单、包配置和协作入口的 git diff --check 通过（仅提示既有 LF/CRLF 转换）。
- 未运行：Windows 重新封装/桌面 EXE 冒烟、手机真机；本次交付源码、离线网页和同步教程。旧版斜向开口组件暂不支持切割，普通开口墙壁需在与其一致的切割面操作；复杂轮廓超出 2500 段时提示减少取点。

## 2026-10-26 · 简化切割工具画布提示

- 变更：将切割工具的画布提示改为“左键取点，Backspace退点，Esc取消”。
- 影响文件：src/app.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build、node --check src/app.js 通过；Node.js 检查离线网页包含新提示且不再包含原提示。未运行全套回归与浏览器操作，本次仅替换一处提示文案。

## 2026-10-26 · 修复多选后单击已选组件无法切回单选

- 变更：平面图、立面图和立体图中，多选后单击其中一个组件，松开鼠标即只选中该组件；编组及宿主附属关系仍沿用整组选择。按下时暂时保留多选，使平面图、立面图中的拖动继续整体移动；Ctrl/Command 增减选择、Alt 拖动复制和 Shift 保留选择沿用原行为。锁定组件或立体图使用世界手柄时也可通过单击收起多选，拖过点击阈值则不误判为单击；Esc、指针取消、失焦和切换工具/视图不提交待处理的单击选择。选择变化不修改工程几何或增加撤销记录。
- 变更：同步内置帮助及外部教程，说明多选后的单击和整体拖动；新增真实浏览器专项，并把三视图单击、取消、锁定、编组及整体拖动断言加入现有空间回归。
- 影响文件：src/app.js、src/help/content.json、tests/verify-spatial-update.cjs、tests/browser-multi-selection.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：新增空间回归断言在修复前构建上复现“单击后仍保留两个组件”的失败；npm run build 成功，最终离线网页 6,990,934 字节；node tests/verify-spatial-update.cjs 及最终 npm test 全部 19 组回归通过，包含创建退出、宿主空洞、世界移动/旋转、楼层、多选属性、列表、切割及模型导出检查。
- 验证：node tests/browser-multi-selection.cjs 最终通过真实 Chrome 的 7 组检查，覆盖三视图 Ctrl 多选后点击任一成员、微小指针抖动、锁定/编组、Esc/指针取消/失焦、立体图拖过点击阈值、平面/立面整体拖动及相对位置、一次撤销/重做、Alt 整体复制、真实拖框多选后单击，以及 390px 画布；无页面异常或在线请求。已查看立体图选择截图，证据在 qa/multi-selection/。
- 验证：使用本机 bundled Python 执行 tools/build-manual.py 成功，同步 8 节教程和 7 段自包含媒体；Node.js 检查内置帮助、外部 Markdown/HTML 均包含新选择说明。node --check 检查应用入口及两个专项脚本通过；本次源码、帮助、测试及日志的 Git 空白检查通过（仅提示既有 LF/CRLF 转换）。
- 未运行：实际 PNG/SVG 下载、手机真机、Windows 重新封装和桌面 EXE 冒烟；本次交付源码、同步教程与离线网页，未修改导出和桌面代码。

## 2026-10-26 · 精简组件操作并改为逐层上移下移

- 变更：左下组件列表移除“复制”“粘贴”，仅保留等宽两列的“编组”“解组”；右侧组件属性底部移除“编辑顶点”“复制副本”“编组”“解组”，保留“上移”“下移”“锁定编辑”和“删除”。顶点工具栏、复制粘贴快捷键及右键复制副本继续可用，右键排序菜单同步显示“上移”“下移”。
- 变更：原置顶/置底改为每次在当前楼层及筛选列表的同级组件间调整一位；连续或分散多选保留所选组件的相对顺序。宿主携带附属空洞的列表行，空洞只在同一宿主内排序，锁定成员或附属空洞阻止整次调整；不改变几何、编组、宿主关系及其他楼层或筛选外组件的槽位。沿用一次操作一次撤销、失败回滚和 JSON 保存，边界不产生空历史。同步内置与外部教程。
- 影响文件：src/editor.html、src/editor.css、src/app.js、src/component-list.js、src/help/content.json、tests/verify-component-list.cjs、tests/verify-world-move.cjs、tests/browser-solid-properties.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：新增 node tests/verify-component-list.cjs 逐层断言在旧构建上复现“一次直接置顶”的失败；npm run build 成功，离线单页 6,991,608 字节，正式种子仍为空工程；重建后的列表专项及最终 npm test 全部 19 组通过，覆盖单选/连续与分散多选、编组、边界、筛选/楼层、锁定、宿主空洞、失败回滚、撤销重做、JSON 和曲线标注排序。
- 验证：一次性 Node.js/Playwright/Chrome 专项通过 1440/390px 与深浅主题共 4 组，确认两处按钮、两列编组布局、真实编组/解组与逐层按钮点击、几何不变及撤销重做；确认右键菜单同义、Ctrl+C/V、复制副本及左侧顶点工具可用，无横向溢出、页面异常或在线请求。已查看桌面浅色及窄屏深色截图，证据在 qa/component-actions/。node tests/browser-component-list.cjs 和 node tests/browser-solid-properties.cjs 均通过，覆盖真实拖排、宿主空洞、自动暂存、宽窄主题和立体属性编辑。
- 验证：全套回归首轮因旧测试仍查找已移除的属性顶点/副本按钮失败，已改查左侧顶点工具、保留的排序按钮及实际复制命令限制。立体属性浏览器脚本首轮因默认网格将 32 取整为 100 失败，已在该自由数值编辑场景显式关闭网格后重跑通过，保留原数值断言；应用网格行为未改。
- 验证：使用本机 bundled Python 执行 tools/build-manual.py 成功，同步 8 节教程与 7 段自包含媒体；Node.js 检查离线按钮、空种子、旧排序文案移除及教程同步通过。node --check 检查本次应用入口、列表模块及三个修改的测试脚本通过；本次源文件、测试、Markdown 教程与日志的 Git 空白检查通过（仅提示既有 LF/CRLF 转换）。
- 未运行：实际 PNG/SVG 下载、手机真机、Windows 重新封装与桌面 EXE 冒烟；本次交付源码、离线网页和同步教程，未改导出或桌面代码。

## 2026-10-26 · 移除规整为矩形功能

- 变更：移除平面、墙壁及宿主空洞属性面板中的“规整为矩形”按钮，同时删除 regularize 命令分发及实现函数。
- 影响文件：src/app.js、src/ui-features.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线单页 6,991,077 字节；node tests/verify-property-inspector.cjs、node tests/verify-spatial-update.cjs、node tests/verify-cutting.cjs 均通过；node --check src/app.js 和 node --check src/ui-features.js 通过；一次性 Node.js 检查确认源码及构建网页不再含 regularize 或按钮文案；git diff --check 通过（仅既有 LF/CRLF 转换提示）。
- 未运行：全套 npm test、真实浏览器交互、实际导出下载及 Windows 重新封装/桌面冒烟；本次仅移除单个属性操作，已运行相关三组回归，未改模型、导出或桌面实现。


## 2026-10-26 · 修复立体图反转拖动复选框勾号异常

- 变更：将立体图控制条的块级输入布局限定为方位/俯仰滑块，恢复“反转水平拖动”“反转垂直拖动”复选框的网格居中勾号，消除选中后变成黑色竖线的显示异常；点击标签、空格切换与偏好保存沿用原行为。
- 影响文件：src/editor.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：修改前在真实 Chrome 复现截图中的黑色竖线；npm run build 成功，离线网页 6,991,089 字节；node tests/verify-min-pitch.cjs 通过，覆盖正常/反转右键拖动、俯仰范围、视角预设和工程不变。
- 验证：一次性 Node.js/Playwright/Chrome 检查通过 1440px/390px 与深浅主题共 4 组，确认两个复选框的勾号布局、标签点击、空格切换、滑块原有布局、控制条无溢出、视图切换及刷新后偏好恢复，工程 JSON/撤销次数不变，无页面异常或在线请求。已查看桌面浅色和窄屏深色修复截图，证据在 qa/solid-view-controls/。本次修改文件的 git diff --check 通过。
- 未运行：全套 npm test、实际导出下载、手机真机、Windows 重新封装/桌面 EXE 冒烟；本次仅修复局部 CSS，未改模型、交互逻辑或桌面代码。

## 2026-10-26 · 修复网格移动只能吸附左边和上边

- 变更：移动网格吸附由固定使用包围框最小坐标，改为比较主组件在每个移动方向上的两侧边界，选距网格更近的一侧对齐；非整格尺寸的组件现在左、右、上、下边均可吸附。沿当前视图投影比较边界，支持旋转组件、立面反向视角及立体图 XYZ 轴约束；方向键移动复用相同规则。保持组件尺寸、多选相对位置、宿主空洞、整层基准高度、Ctrl/Command 暂停、Esc 取消和一次操作一次撤销。同步内置与外部教程，并补充专项验证入口。
- 影响文件：src/grid-snapping.js、src/app.js、src/help/content.json、tests/verify-grid-snapping.cjs、tests/verify-world-move.cjs、tests/browser-grid-boundaries.cjs、tests/browser-grid-snapping.cjs、.codex/rules/validation.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。保留同期立体图复选框的 CSS 修复。
- 验证：新增回归在修复前构建上复现右/下边界未对齐（平面图最大边为 560，预期 600）；npm run build 成功，离线网页 6,991,262 字节。node tests/verify-grid-snapping.cjs 通过新增 28 组两侧边界及 4 个方向键场景，覆盖三视图、XYZ 约束、负坐标、反向立面、旋转/75 cm 网格、尺寸保持和撤销重做；node tests/verify-world-move.cjs 通过；最终 npm test 全部 19 组回归通过。
- 验证：node tests/browser-grid-boundaries.cjs 通过真实 Chrome 的 17 项检查，覆盖四边、正反立面、XYZ、负坐标、旋转组件、历史、编组/宿主空洞、拖动中按下/松开 Ctrl、无累计漂移及 Esc 回滚；已查看右边与下边对齐截图，证据在 qa/grid-boundaries/。node tests/browser-grid-snapping.cjs 通过网格设置、缩放、真实创建/移动/尺寸、历史与取消、JSON 和 390px 设置检查，证据在 qa/grid-snapping/。两项浏览器专项均无页面异常或在线请求。
- 验证：使用本机 bundled Python 执行 tools/build-manual.py 成功，同步 8 节教程和 7 段离线媒体；Node.js 检查内置/外部帮助一致、正式种子为空工程及构建占位符移除通过；node --check 检查本次两个源码和四个测试脚本通过。本次调整了测试的 80 条历史上限预期、旋转边界临近网格的取点及 Chrome 自由拖动坐标精度；原有浏览器尺寸场景改为沿世界 X 轴拖动 150 单位，确保跨过网格取整阈值，保留尺寸变化断言。
- 未运行：本次实际 PNG/SVG 下载、手机真机、Windows 重新封装及桌面 EXE 冒烟；本次交付源码、同步教程与离线网页，自动回归已检查导出隔离及 FBX/OBJ 文件读取。

## 2026-10-26 · 修复楼梯角点合并后的扇形踏步

- 变更：楼梯四个角点中的相邻两点重合、形成三角形时，依据保留的有效端边重新配对踏步插值。原来跨起止端合并后会把踏步线集中到一个角上，现在八种相邻合并方式均形成平行、等距的踏步，保持原有三角形占地；清理尖端重复顶点及零面积立面。普通四边形楼梯沿用原有划分，不改工程格式和已存角点索引。
- 变更：方向箭头、自动踏步数量、立面角点高度、平面旋转和尺寸调整共用同一端点配对；重合角点在立面使用同一端高度，拖动时修改正确的起止高度，沿用一次操作一次撤销/重做及取消。同步内置和外部教程，补充模型/浏览器专项，将三角楼梯回归接入 npm test，并更新验证入口与组数。
- 影响文件：src/model.js、src/geometry.js、src/interactions.js、src/view-features.js、src/app.js、src/help/content.json、package.json、tests/verify-stair-triangles.cjs、tests/browser-stair-triangles.cjs、.codex/project-context.md、.codex/rules/validation.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。保留工作区已有网格吸附、复选框样式、教程及日志修改。
- 验证：新增模型专项在修复前构建上复现踏步纵向跨度 200、预期约 16.6667 的失败；修复后 npm run build 成功，npm test 全部 20 组回归通过。同步教程后再次构建，最终离线网页 6,992,073 字节；最终 node tests/verify-stair-triangles.cjs 通过 32 组角点/旋转/正反高度组合及各自的 JSON、自动数量、平面旋转检查，兼查占地面积、非退化面、箭头位于轮廓内、三视图、重合角点高度与倾斜后的刚体旋转。
- 验证：最终 node tests/browser-stair-triangles.cjs 通过真实 Chrome 的八种相邻角点拖动合并、一次撤销/重做、Esc 回滚、重合端立面高度编辑及 Z 尺寸调整的历史；检查三个视图，实际下载 PNG/SVG/OBJ/FBX，并使用独立 Three.js 读取两个模型文件，各为四个网格且坐标有效。无页面异常或在线请求；已查看平面四向对照、较高俯仰的立体图和实际导出的 PNG，右下角踏步与其余方向一致，证据在 qa/stair-triangles/。首轮浏览器脚本因布局动画尚未结束导致鼠标坐标过期、未实际拖动，等待字体和动画完成后重跑通过，未改变应用交互。
- 验证：使用 bundled Python 执行 tools/build-manual.py 成功；Node.js 检查内置帮助、外部 Markdown/HTML 同步且正式种子为空工程通过。node --check 检查五个修改的源码和两个新增专项通过；本次源码、测试、帮助及协作入口的 git diff --check 通过（仅既有 LF/CRLF 转换提示）。
- 未运行：Windows 重新封装与桌面 EXE 冒烟、手机真机；本次交付源码、同步教程和离线网页，未改桌面代码。

## 2026-10-26 · 修复立体图编组与解组失效

- 变更：移除立体图对 group、ungroup 命令的误拦截。选中实体或实体与文字等混合组件后，左侧“编组”“解组”、右键菜单及 Ctrl/Command＋G、Ctrl/Command＋Shift＋G 均可操作；沿用共享编组元数据、锁定保护和一次操作一次撤销。编组后可在立体图整体移动，宿主继续携带附属空洞；解组不改变几何、宿主关系或其他楼层、隐藏组件。同步内置与外部教程，说明三视图中的编组入口和快捷键。
- 影响文件：src/app.js、src/help/content.json、tests/verify-spatial-update.cjs、tests/browser-grouping.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。保留工作区已有网格吸附、三角楼梯、复选框样式及其他同期修改。
- 验证：新增空间回归在修复前构建上复现“solid button groups geometry”失败，平面图和立面图的对应断言通过；修复后 npm run build 成功，离线单页 6,992,264 字节，node tests/verify-spatial-update.cjs 通过。新增断言覆盖三视图按钮、右键菜单、Ctrl/Command 快捷键、混合组件、宿主空洞与附属锁定、一次撤销重做、跨视图整组选择、JSON 和无效单选不产生历史。
- 验证：node tests/browser-grouping.cjs 通过真实 Chrome 的 1440px/390px、深浅主题共 4 组检查，包含画布 Ctrl 多选、三种编组/解组入口、一次历史和撤销重做、编组后世界 X 轴真实拖动、空洞有效性与锁定、JSON 校验、自动暂存刷新后再次解组及无横向溢出；无页面异常或在线请求。已查看桌面浅色及窄屏深色截图，证据在 qa/grouping/。首轮浏览器脚本误将 Ctrl 作为 mouse.click 选项，导致未实际多选；改用真实键盘按下/松开后重跑通过，未调整应用选择逻辑或放宽断言。
- 验证：使用 bundled Python 执行 tools/build-manual.py 成功，同步 8 节教程与 7 段自包含媒体；Node.js 检查内置及外部帮助一致、源码及嵌入正式种子仍为空、构建插入标记移除通过。node --check 检查本次应用入口和两个测试脚本通过；本次源码、测试和 Markdown 教程的 git diff --check 通过（仅既有 LF/CRLF 转换提示）。
- 未运行：本次实际 PNG/SVG 下载、手机真机、Windows 重新封装与桌面 EXE 冒烟；本次更新源码、同步教程和离线网页，未改导出或桌面代码。

- 验证：最终 npm test 全部 20 组回归通过，包含新增编组断言、空间交互、立体世界移动/旋转/尺寸、吸附、多选属性、组件列表、切割及独立 Three.js 读取的 FBX/OBJ 自动检查。本次源文件、测试、Markdown 教程和追加日志的 git diff --check 通过。

## 2026-10-26 · 属性尺寸编辑取消整格限制

- 变更：属性编辑器的单选、多选尺寸输入和三轴数值横向拖动不再受“网格吸附”取整限制，可设置小数及小于一格的有效尺寸，无需按住 Ctrl/Command；厚度、宽度、半径和起止高度等参数编辑也不再触发整件组件的整格缩放。多选直接输入仍统一设值，拖动仍保留各组件的数值差；保留尺寸下限、圆形约束、宿主空洞联动、锁定保护、失败回滚、一次操作一次撤销/重做与取消。画布中的创建、移动和尺寸手柄继续使用网格吸附。
- 变更：更新三轴数值提示、内置与外部教程及项目上下文，明确属性数值与画布网格操作的行为；扩充属性回归和真实浏览器检查，调整网格专项的属性尺寸预期。
- 影响文件：src/property-inspector.js、src/help/content.json、tests/verify-property-inspector.cjs、tests/verify-grid-snapping.cjs、tests/browser-property-inspector.cjs、tests/browser-property-scrub.cjs、.codex/project-context.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。保留工作区其他同期修改。
- 验证：新增属性回归在修改前构建上复现输入 300.375 被取整为约 300 的失败。修复后 node tests/verify-property-inspector.cjs 通过；同步教程后 npm run build 成功，最终离线网页 6,992,360 字节；最终 npm test 全部 20 组回归通过。新增检查覆盖五类旋转实体的 XYZ、75/100 cm 网格、单选/批量小数与小于一格尺寸、参数编辑不改变无关尺寸、宿主空洞、圆形联动、精细拖动保留差值、取消及撤销重做；网格专项同时确认画布尺寸吸附保留。
- 验证：node tests/browser-property-inspector.cjs、node tests/browser-property-scrub.cjs、node tests/browser-grid-snapping.cjs 均通过真实 Chrome 操作；覆盖网格开启时的单选/多选输入与历史、三视图九项数值拖动、小数差值、Shift 精细、Ctrl/Command 与网格开关不影响属性尺寸、尺寸下限/反向拖动、宿主/圆形约束、七种取消、无效批量回滚、锁定、JSON、12 组宽窄屏/主题及实际画布创建/移动/尺寸吸附。无页面异常；输入及网格专项无在线请求。已查看桌面多选 337.25 cm 和 390px 数值拖动截图，证据在 qa/property-inspector/、qa/property-scrub/、qa/grid-snapping/。输入专项首轮因 37.250000000000014 与 37.25 的浮点严格相等断言失败，改用 1e-6 精度比较后重跑通过，未修改应用数值或网格行为。
- 验证：使用 bundled Python 执行 tools/build-manual.py 成功；Node.js 检查三处更新说明在内置帮助及外部 Markdown/HTML 中一致、构建插入标记已移除且正式种子仍为空工程。node --check 检查属性源码与四个修改的专项脚本通过；本次文件 git diff --check 通过（仅既有 LF/CRLF 转换提示）。
- 未运行：实际 PNG/SVG 下载、手机真机、Windows 重新封装及桌面 EXE 冒烟；本次交付源码、同步教程与离线网页，自动回归已验证 FBX/OBJ 文件读取与导出隔离。

## 2026-10-26 · 同一楼层的实体默认使用相同颜色

- 变更：平面（矩形、圆形）、墙壁、楼梯、爬梯和旋转楼梯的新建填充色及边线色按楼层统一，默认色保存在 floors[].componentColor。新增楼层从固定柔和色板分配颜色，12 色用完后复用，支持全部 30 层；改色、排序或清空组件后保留该层默认色。复制保留原色，文字、路线和标记沿用标注配色。
- 变更：兼容已有工程及原 planeColors 配色记录，载入时保留已有组件外观，无默认色的楼层以该层首个实体的填充色初始化；校验新字段且不修改导入源数据。沿用创建操作的撤销、重做、取消和暂存流程，工程版本仍为 7。同步内置及外部教程，补充颜色专项与验证入口。
- 影响文件：src/creation-colors.js、src/help/content.json、tests/verify-v9.cjs、tests/browser-floor-colors.cjs、.codex/rules/validation.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。保留工作区已有网格、三角楼梯、编组、属性及其他同期修改。
- 验证：新增断言在修改前构建上复现同层四个平面使用四种颜色、预期一种的失败；修复后 npm run build 成功，离线网页 6,992,646 字节。node tests/verify-v9.cjs 通过同层五类实体、30 层分配/复用、手动色与清空保持、旧工程原色与配色记录、非法字段、楼层新增/复制/删除、一次撤销重做和 JSON 检查；最终 npm test 全部 20 组回归通过。
- 验证：node tests/browser-floor-colors.cjs 通过真实 Chrome 六种创建入口、两个楼层、三视图、属性改色、撤销重做、Esc 取消、JSON 与自动暂存刷新恢复检查，无页面异常或在线请求；已查看单层与双层立体图截图，证据在 qa/floor-colors/。首轮脚本因“新增楼层”选择器匹配两个入口中止，限定图稿设置内按钮后重跑通过，未调整应用行为。
- 验证：使用 bundled Python 执行 tools/build-manual.py 成功；Node.js 检查全部帮助步骤在内置/外部说明中同步、正式种子为空及构建插入标记移除通过。本次源码与两个测试的 node --check、相关源码/测试/帮助/验证规则及日志的 git diff --check 通过（仅既有 LF/CRLF 转换提示）。
- 未运行：本次实际 PNG/SVG 下载、手机真机、Windows 重新封装和桌面 EXE 冒烟；本次交付默认色逻辑、教程和离线网页，未改导出或桌面代码，自动回归已覆盖 SVG/模型导出及 FBX/OBJ 独立读取。
## 2026-10-28 · 移除圆形与椭圆模板提示及转换按钮

- 变更：选中圆形或椭圆时，属性面板不再显示“圆形／椭圆模板：大小工具调整宽高，顶点调整外接框。”提示及“转为多边形”按钮。
- 影响文件：src/advanced-interactions.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；Node.js 检查源码与构建页面均不再包含上述提示和按钮文字，通过。未运行完整回归、真实浏览器和桌面封装，本次仅删除属性面板的一行界面输出。

## 2026-10-28 · 楼梯零踏步生成倾斜平面

- 变更：楼梯踏步数量允许设置为 0，此时沿现有轮廓、底端/顶端高度和梯板厚度生成连续斜面；兼容相邻角点合并后的三角轮廓、升降方向、等高端点和组件旋转。正数仍生成水平踏步，数量范围为 0–100；输入数量沿用手动模式、原子撤销重做及 JSON/暂存恢复，三视图和四种导出共用同一几何。未新增界面或教程说明文字，保留工作区原有其他改动。
- 影响文件：src/model.js、src/app.js、tests/verify-stair-triangles.cjs、tests/verify-mesh-export.cjs、tests/browser-stair-ramp.cjs、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，离线单页 6,992,632 字节；楼梯回归通过原有 32 组三角踏步及新增 27 组零踏步斜面检查，覆盖端点、连续顶面、有效侧面、三视图、JSON、数量输入、一次撤销重做及非法数量。node tests/verify-mesh-export.cjs 通过，新增斜面体积、闭合网格及独立 Three.js FBX/OBJ 读取检查。
- 验证：node tests/browser-stair-ramp.cjs 通过真实 Chrome 的数量输入、起止高度编辑、撤销重做、JSON 载入、刷新暂存恢复、三视图与 390px 窄屏输入；实际下载 PNG/SVG/OBJ/FBX，并独立读取两个模型文件，确认为 12 个三角面的连续梯板。无页面异常或在线请求；已查看立体图、窄屏截图及 PNG 成品，证据在 qa/stair-ramp/。初轮测试的属性 ID、撤销后选择状态及导出关闭按钮选择器有误，修正测试入口后重跑通过。
- 验证：本次两个应用源码及三个测试脚本的 node --check 通过；src/model.js、src/app.js、tests/verify-mesh-export.cjs 的 git diff --check 通过，仅有既有 LF/CRLF 转换提示。
- 未运行：Windows 重新封装与桌面 EXE 冒烟、手机真机；本次改动网页模型和属性数量下限，未改桌面代码。
- 验证：最终 npm test 全部 20 组应用回归通过；本次源码、已跟踪测试及追加日志的 git diff --check 通过。

## 2026-10-28 · 删除楼梯属性说明

- 变更：删除楼梯属性面板中的“单段楼梯；同端高度联动，踏步保持水平。转角可组合独立楼梯和平面。”提示。
- 影响文件：src/app.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；PowerShell 检查源码及构建页面均不再包含该提示，通过。未运行完整回归、真实浏览器及桌面封装，本次仅删除提示文字。

## 2026-10-30 · 精简移动和平移名称并统一工具按钮布局

- 变更：绘图工具“移动组件”改为“移动”，“平移视图”改为“平移”；保留现有图形、梯子、标注分组，二字标签按图标、名称、快捷键或展开箭头三列对齐，略增按钮文字和间距。平移横跨两格，填满两列布局的末行或三列布局的末行剩余位置；991–1250px 桌面窗口保留快捷键提示。同步内置及外部教程中的移动按钮名称，不改变工具操作、工程数据和撤销历史。
- 影响文件：src/editor.html、src/endfield-shell.css、src/help/content.json、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次浏览器检查脚本及证据位于 qa/tool-labels/。保留工作区已有分组菜单及其他同期改动。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功，同步 8 节教程与 7 段离线媒体；node tests/verify-world-move.cjs 通过。Node.js 检查源码、内置/外部教程与构建页面不再包含旧移动按钮名称、构建占位符已移除、正式种子为空，通过；git diff --check 通过，仅有既有 LF/CRLF 提示。
- 验证：node qa/tool-labels/check.cjs 通过真实 Chrome 的 320–1600px 共 11 种宽度、深浅主题共 22 组检查，确认二字标签、图标/提示无重叠与裁切、快捷键始终可见、窄屏触控高度、末行填满、移动/平移点击及 W/H 快捷键与历史隔离；无页面异常或在线请求。已查看 1600px、1024px 浅色及 390px 深色截图，视觉、响应式及交互均 verified，证据在 qa/tool-labels/。node tests/browser-tool-groups.cjs 通过鼠标/键盘/触屏、八种创建路径、历史隔离、视图可用性、42 组菜单布局与减少动态效果检查；证据在 qa/tool-groups/。Chrome 首次在沙箱内启动受 EPERM 限制，获准启动后重跑通过。
- 设计：沿用 Endfield 工具工作台与系统黄主题，视觉锚为编辑画布，工具区以清晰对齐为特征；本次不新增装饰母题。
- 未运行：全套 npm test、实际导出下载、Windows 重新封装与桌面 EXE 冒烟、手机真机；本次仅调整工具文案与局部布局，已完成相关自动回归和真实 Chrome 检查。

## 2026-10-30 · 绘图工具按图形、梯子和标注分组

- 变更：左侧“矩形、圆形”合并为“图形”，“楼梯、爬梯、旋转楼梯”合并为“梯子”，“文字、标记、路线”合并为“标注”。鼠标悬停出现图标轻微抬升/转动、箭头位移和短促菜单展开；点击、Enter/空格及上下方向键也可打开，菜单支持方向键循环、Home/End、Enter/空格确认、Tab 离开和 Esc 收起并恢复焦点。子工具选择沿用现有创建逻辑和 P/C/T/M/L 快捷键，自动收起菜单、同步分组选中态；窄屏选择子工具后返回画布。
- 变更：菜单使用浏览器顶层浮层，避免被侧栏滚动容器裁切；按视口选择右侧或上下方位置，工具区滚动时跟随仍可见的按钮、滚出后关闭，外部点击、失焦、切换工具/视图/图稿时收起。保留空工程、曲线图、立面和立体图的工具限制；菜单浏览、焦点导航不改变工程、撤销历史或选中组件的位置。尊重减少动态效果偏好。同步内置与外部教程，并将现有浏览器回归的相关点击改为通过分组菜单选择。
- 界面：Build；沿用地图/区域导航家族的空间画布与侧栏工具、系统黄和已有字体，以清晰的工具分类及按需展开为识别点；未引入官方图像、Logo 或额外装饰母题。视觉、响应式和交互均 verified：已查看桌面浅色与 390px 深色菜单截图，结合下列真实浏览器检查。
- 影响文件：src/editor.html、src/endfield-shell.css、src/ui-shell.js、src/help/content.json、tests/browser-tool-groups.cjs、tests/tool-menu.cjs、tests/browser-ellipse-placement.cjs、tests/browser-floor-colors.cjs、tests/browser-grid-snapping.cjs、tests/browser-ui-shell.cjs、tests/browser-ark-ui.cjs、tests/browser-endfield-workbench.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。保留同期工作区的摄像机导航、工具文字/对齐等其他修改。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。Node.js Script 语法解析检查本次界面片段及八个新增/调整的测试入口通过；检查分组工具帮助在内置页面、Markdown、外部 HTML 中同步、正式种子 documents 为空、构建插入标记已移除通过。git diff --check 通过，仅有既有 LF/CRLF 转换提示。
- 验证：node tests/browser-tool-groups.cjs 通过真实 Chrome 的鼠标悬停/跨间隙/离开、单一菜单、外部关闭、焦点/键盘、P/C/T/M/L、八种子工具实际创建、历史隔离、方向键不移动组件、图稿/三视图限制、减少动效与触屏返回画布；检查 1600/1024/990/768/430/390/360px × 深浅主题 × 三组菜单共 42 组布局，浮层可命中、无越界和页面横向溢出。无页面异常或在线请求，证据在 qa/tool-groups/。初轮真实浏览器复现窄屏滚动到按钮后菜单被延迟滚动事件误关，修复为跟随定位后重跑通过。
- 验证：node tests/browser-ellipse-placement.cjs、node tests/browser-floor-colors.cjs、node tests/browser-grid-snapping.cjs 均通过，覆盖分组入口的圆/椭圆首帧、Shift/快捷键、真实绘制与放置、楼层配色、网格、撤销重做、取消、JSON/暂存及窄屏；均无页面异常或在线请求。node tests/verify-component-list.cjs 通过；全套初轮发现新菜单键盘捕获未兼容以 document 为目标的合成事件，补上 closest 能力检查后专项重跑通过。
- 未运行：本次实际导出文件下载、手机真机、Windows 重新封装和桌面 EXE 冒烟；本次修改工具菜单和教程，未改模型、导出或桌面代码。仅调整入口的 browser-ui-shell、browser-ark-ui、browser-endfield-workbench 已检查语法，未单独重跑。
- 验证：最终 npm test 全部 21 组应用回归通过（含同期新增的摄像机导航专项），覆盖版本兼容、空间编辑、楼梯、三视图变换、吸附、属性、组件列表、切割、导出内存与独立 Three.js FBX/OBJ 读取。本次分组菜单及教程已保留在最终离线构建中。


## 2026-10-30 · 立体图摄像机键盘移动与右键滚轮调速

- 变更：立体图未选中组件时，按住 W/S 沿当前朝向在水平面前进/后退，A/D 左右移动，Q 下降、E 上升；使用现有正交投影平移视野，可组合方向，按实际帧间时间连续移动并归一化组合速度。松开按键、Esc、组件选择、切换工具/图稿/视图、文字或表单焦点、窗口失焦、页面隐藏与指针取消时停止；进入画布按右键转向时保留已按住的移动键。Ctrl/Command/Alt、中文输入法组合、文字编辑和弹窗不触发摄像机移动。
- 变更：移除选择工具的 Q 快捷键及按钮标注；选中组件后保留 W 移动、E 旋转等既有工具操作。立体图按住右键滚轮向上加速、向下减速，默认 600 cm/s，限制在 10–100000 cm/s，状态栏显示速率；兼容像素/行/页滚轮增量，调速不缩放、不在松开右键时误弹菜单，保留右键单击菜单、右键拖动转向及普通滚轮缩放。摄像机和速率不写入工程、不增加撤销记录。同步内置及外部教程，保留工作区已有工具分组、名称和布局修改。
- 影响文件：src/camera-navigation.js、src/app.js、src/keyboard.js、src/editor.html、src/help/content.json、tools/build.mjs、package.json、tests/verify-camera-navigation.cjs、tests/browser-camera-navigation.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，最终离线网页 7,002,473 字节；使用 bundled Python 执行 tools/build-manual.py 成功，同步 8 节教程与 7 段自包含媒体。npm test 全部 21 组应用回归通过；最终 node tests/verify-camera-navigation.cjs 通过，覆盖 90 组方向/俯仰/按键组合、组合归一化、帧时间与按键重复、松键/取消/失焦/隐藏/文字/IME/组合键/弹窗/选择/视图保护、W/E 工具和 Q 移除、调速上下限及三种滚轮模式、菜单/转向/缩放兼容，以及工程、历史、导出几何与完整图稿边界隔离。
- 验证：最终 node tests/browser-camera-navigation.cjs 通过真实 Chrome 的六方向连续按键、松键停止、实际移动速率变化、右键滚轮无缩放/菜单、先按移动键再进入画布转向、原有菜单及缩放、选中组件后 W/E 与 Q 行为、表单及文字输入、视图切换和多方向组合；无页面异常或在线请求，证据在 qa/camera-navigation/，已查看立体图截图。沙箱首次启动 Chrome 遇到 EPERM，获准独立启动后完成检查。测试初轮修正了把下拉框当文本框、以视野辅助网格比较整个 SVG，以及轮速测试未恢复基准速率的测试假设，最终断言全部通过。
- 验证：本次应用、构建及新增测试的 node --check 通过；Node.js 检查内置和外部帮助同步、构建占位符移除及正式种子为空工程通过；本次跟踪源码、测试配置和 Markdown 教程的 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：本次实际图片/模型下载、手机真机、Windows 重新封装与桌面 EXE 冒烟；本次交付源码、教程和离线网页，未改桌面代码，自动回归已覆盖模型导出与独立读取。

## 2026-10-30 · 平移按钮恢复统一尺寸

- 变更：移除平移按钮独占两格的特殊布局，平移与其他绘图工具保持相同宽度、高度、内边距及图标/文字/快捷键对齐，所有响应式布局统一按一格排列。
- 影响文件：src/endfield-shell.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；更新 qa/tool-labels/check.cjs 的尺寸检查与截图证据，保留工作区其他同期修改。
- 验证：npm run build 成功；node qa/tool-labels/check.cjs 通过真实 Chrome 的 320–1600px 共 11 种宽度、深浅主题共 22 组检查，确认平移与所有同级工具等宽等高，标签/图标/快捷键无裁切和重叠，移动/平移点击与 W/H 快捷键正常，工程及历史不变，无页面异常或在线请求。已查看 1600px 桌面和 768px 工具面板截图，证据在 qa/tool-labels/；git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：全套 npm test、实际导出下载及 Windows 重新封装/桌面冒烟；本次仅删除一条 CSS 跨列规则，已完成真实浏览器布局与点击/快捷键检查。


## 2026-10-30 · 补齐组件类别并将图形分组更名为平面

- 变更：左侧组件筛选新增“爬梯”“旋转楼梯”“标记”“集合实体”，与现有平面、墙壁、空洞、楼梯、文字、路线一起覆盖全部 10 类组件。矩形、圆形和多边形统一归入“平面”，交集与差集结果归入“集合实体”；筛选沿用当前楼层范围，只影响组件列表，不改画布可见性、选择、工程数据或撤销历史。
- 变更：绘图工具分组“图形”更名为“平面”，保留三个子工具与原有菜单操作。同步内置说明和外部 Markdown/HTML 教程，补充组件类别筛选说明；保留工作区其他同期修改。
- 影响文件：src/editor.html、src/help/content.json、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。node tests/verify-component-list.cjs 通过，覆盖筛选范围选择、排序、宿主空洞、当前楼层、取消、撤销重做、JSON 和三视图。
- 验证：node qa/component-categories/check.cjs 通过真实 Chrome 的 10 类筛选、矩形/圆形/多边形共同归类、真实集合结果、楼层隔离、空结果、曲线图标注筛选及“平面”菜单；逐类检查工程、选择、撤销记录和画布不变，桌面浅色与 390px 深色无页面横向溢出，无页面异常或在线请求。证据在 qa/component-categories/。Chrome 首次启动遇到沙箱 EPERM，获准使用独立临时配置后完成检查。
- 验证：Node.js 检查内置及外部教程名称和类别同步、正式种子为空工程、构建占位符已展开通过；本次 HTML、帮助源和 Markdown 教程的 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：全套 npm test、实际图片/模型导出下载、手机真机、Windows 重新封装和桌面 EXE 冒烟；本次仅补齐现有筛选入口、调整分组文案和教程，未修改模型、筛选逻辑、导出或桌面代码。


## 2026-10-30 · 多边形逐点闭合创建

- 变更：在矩形、圆形所在的工具菜单新增“多边形”。空间图平面视图选择后逐点取点，显示边线、填充预览及首点闭合提示；至少三个顶点后点击首点附近自动闭合并创建，也可通过 Enter、双击或“完成绘制”闭合。新对象复用平面模型、楼层默认配色和厚度，自动选中并进入顶点编辑；取点阶段不改工程，整个创建只提交一次历史，支持撤销重做、保存恢复及三视图显示。
- 变更：支持 Backspace / Delete 退点，Esc、右键、指针取消、切换工具/视图/楼层/图稿或选择组件取消草稿。逐点遵循网格吸附，Ctrl / Command 暂停；保留楼层原有高度，不对楼层高度取整。重复点不累加，自交、触边、重叠、回折或无面积轮廓不创建，保留草稿供退点纠正。同步工具提示、内置/外部教程及离线网页，保留工作区其他同期修改。
- 影响文件：src/polygon-tool.js、src/app.js、src/interactions.js、src/advanced-interactions.js、src/editor.html、src/usage-help.js、src/help/content.json、tools/build.mjs、package.json、tests/verify-polygon.cjs、tests/browser-polygon.cjs、tests/browser-tool-groups.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功，同步 8 节教程与 7 段自包含媒体。node tests/verify-polygon.cjs 通过，覆盖预览/闭合、一次撤销重做、凹多边形与正反绕序、楼层配色和非整格高度、网格/Ctrl、JSON、三视图、导出草稿隔离、非法轮廓纠错及取消/视图限制；已接入 npm test。
- 验证：node tests/browser-polygon.cjs 通过真实 Chrome 的菜单入口、鼠标首点附近闭合、凹轮廓预览、实体顶点拖动、撤销重做、三视图、网格与 275 高度、Ctrl 自由取点、Enter/按钮闭合、自交后退点修正、Esc/右键/工具/视图取消、390px 深色菜单与画布及触摸逐点闭合；实际下载并查看 PNG、检查 SVG 无草稿辅助元素。无页面异常或在线请求，已查看桌面预览、窄屏菜单/成品与 PNG，证据在 qa/polygon/。Chrome 首次在沙箱内启动受 EPERM 限制，获准独立启动后检查通过。
- 验证：node tests/browser-tool-groups.cjs 通过九种子工具实际创建、鼠标/键盘/触摸菜单操作、历史隔离、视图限制及深浅主题共 42 组布局，无页面异常或在线请求，证据在 qa/tool-groups/。本次源码及新增/调整测试的 node --check、教程同步/构建占位符/空种子检查和 git diff --check 均通过；Git 仅提示既有 LF/CRLF 转换。
- 未运行：Windows 重新封装、桌面 EXE 冒烟及手机真机；本次交付网页功能和教程，未修改桌面代码。
- 验证：本次 npm test 全部 23 组应用回归通过。最终重新执行 npm run build 成功（离线网页 7,023,907 字节）、bundled Python tools/build-manual.py 成功，随后 node tests/verify-polygon.cjs 再次通过；最终离线入口/帮助/拼装占位符/空种子检查与 git diff --check 通过。


## 2026-10-30 · 移除旧版空洞组件筛选类别

- 变更：移除组件类别下拉框中的“空洞”及已无入口的独立空洞筛选分支，保留 9 种现有组件类型和“全部”。当前工具栏没有独立打洞创建入口，不再将内部旧版兼容类型列为现有类别。同步内置及外部教程的类别说明。
- 兼容：保留旧工程的 hole 数据校验、宿主开口几何和导出支持；“全部”中既有附属开口仍随宿主列出并可编辑、排序、保存和撤销。调整已有组件列表回归，使旧开口的同宿主排序从“全部”列表验证，同时确认不再提供独立空洞筛选选项。
- 影响文件：src/editor.html、src/component-list.js、src/help/content.json、tests/verify-component-list.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；更新本地 qa/component-categories/ 检查及证据，保留其他同期修改。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。node tests/verify-component-list.cjs 通过，覆盖旧附属开口在“全部”中随宿主排序、锁定、取消、JSON 兼容与撤销重做，以及现有组件筛选、多选、楼层和三视图。
- 验证：node qa/component-categories/check.cjs 通过真实 Chrome 的 9 类现有组件筛选、无空洞类别、平面子形状和真实集合结果、楼层隔离、工程/选择/撤销/画布不变、曲线图及桌面浅色/390px 深色检查，无页面异常或在线请求；使用独立临时 Chrome 配置，证据在 qa/component-categories/。Node.js 检查源码及构建后下拉框为 9 类加“全部”、内外教程同步、正式种子为空通过；本次修改的 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：全套 npm test、实际导出下载、手机真机、Windows 重新封装和桌面 EXE 冒烟；本次清理分类入口与教程，未改旧开口几何、导出或桌面实现。


## 2026-10-30 · 集合工具组与实体交集、差集

- 变更：左侧新增“集合”工具组，包含即时执行的“交集”“差集”，沿用现有悬停/点击/键盘菜单与窄屏面板行为；选中至少两个可见、未锁定实体后启用，平面、墙壁、楼梯、爬梯、旋转楼梯和既有集合结果均可参与，三视图操作使用同一三维几何。交集保留所有所选实体共同占据的体积；不相交时删除所选实体。差集删除任意两件的重叠体积、保留各自剩余部分；完全被另一件包裹的组件直接删除，外层组件不挖洞；完全重合的组件全部删除，不相交的差集保持原样，操作结果不依赖选择顺序。
- 变更：使用离线 BSP 实体运算，处理凹轮廓、椭圆/圆弧、宿主空洞、任意旋转和跨楼层世界坐标；楼梯等组合结构先构造封闭材料体积，防止装饰面参与运算。实际修改的结果存为带局部坐标边界多边形的“集合实体”，保留来源颜色、楼层、位置、朝向和透明度；消费宿主开口并融入材料边界，解除被修改实体的原编组，同组选中的标注保留；隐藏/锁定实体及附属空洞不可运算。结果支持再次集合、独立选择/移动/旋转、三轴尺寸、复制、网格及组件吸附、自动暂存、JSON 保存恢复和 PNG/SVG/FBX/OBJ 导出，保留真实边线与立体明暗；不再显示原组件独立顶点或踏步参数。复杂度超限时在替换模型前报错；每次操作作为一条撤销/重做记录。
- 影响文件：src/set-geometry.js、src/set-tools.js、src/app.js、src/editor.html、src/interactions.js、src/world-transform.js、src/move-snapping.js、src/creation-colors.js、src/render.js、src/render-features.js、src/mesh-export.js、src/ui-shell.js、src/keyboard.js、src/usage-help.js、src/help/content.json、tools/build.mjs、package.json、tests/verify-sets.cjs、tests/browser-sets.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。保留工作区同期多边形、摄像机、菜单及布局修改。
- 验证：npm run build 成功；npm run manual 遇到系统 Python 商店占位入口，改用 bundled Python 执行 tools/build-manual.py 成功，内置与外部说明已同步。最终 npm test 全部 23 组应用回归通过；初轮在同期透视摄像机实现与旧摄像机测试预期不一致处停止，同期测试更新后重新完成整套回归。集合专项另行多次通过，覆盖包裹/重合/接触/高度分离、三件以上与三重重叠、断开结果、空洞、曲线、凹轮廓、五类源实体、旋转墙体/楼层、微小体积、12 组非整数包围盒的独立区间体积校验、三视图原子历史、尺寸/刚体变换/复制/JSON、标注保留及无效选择保护。
- 验证：最终 node tests/browser-sets.cjs 通过独立临时配置的真实 Chrome 多选、悬停/点击/键盘菜单、撤销重做、暂存重载、移除区域命中、实际属性输入和角点缩放、立体旋转/尺寸手柄及 1440/990/390/360px 深浅主题共 8 组菜单布局；实际下载 PNG/SVG/OBJ/FBX，用独立 Three.js 读取器校验两个模型格式的体积，并通过保留区/移除区射线检查。无页面异常或在线请求，已查看桌面立体图与窄屏菜单截图，证据在 qa/sets/。Chrome 首次在沙箱内启动遇到 EPERM，获准独立启动后通过；初轮浏览器测试修正了撤销会清空选择的既有行为预期，最终断言通过。
- 验证：本次源码、拼装脚本及新增测试的 node --check 通过；集合说明同步、构建占位符移除和正式种子为空检查通过；本次相关源码、教程和配置的 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：Windows 重新封装、桌面 EXE 冒烟及手机真机；本次交付源码、教程与离线网页，浏览器已完成四种格式实际下载检查。


## 2026-10-30 · 精简属性面板与模型导出说明

- 变更：删除墙壁属性面板中的平面/立面尺寸与顶点说明，删除文字属性面板中的双击输入与自动黑白选色说明；模型导出提示改为“导出所有可见实体，世界坐标 1:1，不包含标注”。保留现有属性控件和导出行为。
- 影响文件：src/app.js、src/editor.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；保留工作区其他同期修改。
- 验证：npm run build 成功；通过临时 Node.js/jsdom 检查确认三段旧文案从源码和构建产物移除，墙壁厚度与文字内容控件保留，模型导出提示与指定文案完全一致，FBX/OBJ 显示提示、SVG 隐藏提示且三种预览均就绪，无 jsdom 页面异常。node --check src/app.js 和本次文件 git diff --check 通过，仅有既有 LF/CRLF 转换提示。
- 未运行：全套 npm test、真实浏览器视觉检查、实际文件下载及 Windows 重新封装/桌面冒烟；本次仅精简三处界面说明，未改编辑与导出逻辑。

## 2026-10-30 · 降低立体视图右键旋转灵敏度

- 变更：立体视图右键拖动的水平、垂直旋转灵敏度均降低 25%；水平由 0.4°/像素调整为 0.3°/像素，垂直由 0.3°/像素调整为 0.225°/像素，保留两轴原有速度比例。正交与透视视图共用调整后的系数，保留反向设置、俯仰范围、右键单击菜单和右键滚轮移动调速。
- 影响文件：src/app.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；浏览器检查更新本地 qa/camera-navigation/ 证据。
- 验证：npm run build 成功；node tests/verify-camera-navigation.cjs、node tests/verify-min-pitch.cjs、node tests/verify-horizon.cjs 均通过，覆盖摄像机导航、普通/反向右键旋转及俯仰边界、工程和历史隔离、351 组地平线网格场景。node tests/browser-camera-navigation.cjs 通过真实 Chrome 的右键旋转与键盘移动组合、右键菜单、滚轮调速及普通缩放等检查；沙箱内首次启动遇到 EPERM，获准使用独立临时配置后通过。
- 未运行：全套 npm test、实际导出下载、Windows 重新封装和桌面 EXE 冒烟；本次仅调整右键旋转的两个系数，已运行相关自动回归和真实浏览器交互检查。

## 2026-10-30 · 立体视图右键旋转灵敏度再次降低 25%

- 变更：按进一步调整要求，在上一轮结果上将水平和垂直右键旋转灵敏度再降低 25%；水平由 0.3°/像素改为 0.225°/像素，垂直由 0.225°/像素改为 0.16875°/像素。当前灵敏度为最初的 56.25%，保留两轴速度比例及正交/透视视图共用行为。
- 影响文件：src/app.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；真实浏览器检查更新本地 qa/camera-navigation/ 证据。
- 验证：本轮重新运行 npm run build 成功；node tests/verify-camera-navigation.cjs、node tests/verify-min-pitch.cjs 均通过；node tests/browser-camera-navigation.cjs 使用独立临时配置通过真实 Chrome 的右键旋转、旋转与连续移动组合、菜单、滚轮调速及普通缩放检查。
- 未运行：本轮全套 npm test、地平线网格专项、实际导出下载、Windows 重新封装与桌面 EXE 冒烟；本轮仅再次调整两个旋转系数，已重新运行摄像机及俯仰回归和真实浏览器交互检查。

## 2026-10-30 · 立体视图右键旋转灵敏度设为最初的 50%

- 变更：将立体视图右键拖动的水平旋转系数设为 0.2°/像素，垂直旋转系数设为 0.15°/像素，两轴均为最初系数的 50%；保持正交/透视视图共用、反向控制与原有俯仰限制。
- 影响文件：src/app.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；浏览器检查更新本地 qa/camera-navigation/ 证据。
- 验证：本轮 npm run build、node tests/verify-camera-navigation.cjs、node tests/verify-min-pitch.cjs 均通过；node tests/browser-camera-navigation.cjs 使用独立临时配置通过真实 Chrome 的右键旋转与连续移动组合、菜单、滚轮调速及普通缩放检查。
- 未运行：全套 npm test、地平线网格专项、实际导出下载、Windows 重新封装及桌面 EXE 冒烟；本次仅调整两个旋转系数，已重新运行相关回归与浏览器交互检查。

## 2026-10-30 · 将现有 Logo 用作网页图标

- 变更：浏览器标签页及收藏使用页头现有黄色叠层 Logo，沿用相同 SVG 图形和信号黄配色，加入深色背景保证深浅浏览器主题下的辨识度；图标以内嵌 SVG data URL 随离线单页交付。
- 影响文件：src/editor.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本地检查证据在 qa/favicon/。
- 验证：npm run build 成功；通过临时 Node.js/Playwright 脚本使用独立配置的真实 Chrome 打开 dist/index.html，确认仅有一个 SVG favicon、图形与页头 Logo 一致、颜色一致，深浅主题均能在现有 CSP 下解码，16/32/64px 均有可见黄色图形及不透明背景，无页面异常或在线请求；已查看 64px 图标预览。首次沙箱内启动 Chrome 遇到 EPERM，获准独立启动后检查通过。src/editor.html、dist/index.html 的 git diff --check 通过，仅有既有 LF/CRLF 转换提示。
- 未运行：全套 npm test、实际导出下载、Windows 重新封装及桌面 EXE 冒烟；本次仅增加网页 favicon，未改编辑器和桌面逻辑。

## 2026-10-30 · 网页图标改为透明背景

- 变更：按要求移除 favicon 的深色底，仅保留现有黄色叠层 Logo 描边，图标背景透明；继续内嵌在离线网页中。
- 影响文件：src/editor.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；临时 Node.js/Playwright 脚本通过独立配置的真实 Chrome 检查，SVG 仅有一个 fill="none" 的 Logo 路径、图形与页头一致，图标正常解码，64px 渲染四角及空白区域透明、黄色描边可见，无页面异常；证据在 qa/favicon-transparent/。本次文件 git diff --check 通过，仅有既有 LF/CRLF 转换提示。
- 未运行：全套 npm test、导出下载和 Windows 封装/桌面冒烟；本次仅移除 favicon 背景路径。


## 2026-10-30 · 透视三维漫游、WebGL 加速与精简立体图工具栏

- 变更：修正上一轮摄像机只平移正交视口、无法靠近组件的问题。未选中组件时按 WASD 自动进入透视，W/S 沿视线在真实三维坐标中前进/后退，A/D 横移，Q/E 世界高度升降；近处组件会变大，可穿过组件。右键拖动在相机当前位置转头，透视俯仰支持 -90°–90°；组合方向按实际世界向量归一化。保留松键、失焦、输入、选择、取消及切换视图等停止保护和原有组件工具键。正交投影仍可从下方下拉框切回，保持原有三视图测图行为；切换平面/立面退出漫游。
- 变更：按后续要求，透视模式禁用普通滚轮及画布加减缩放，保持固定视角，靠近/远离通过移动相机完成；右键＋滚轮仍仅调节移动速率。正交立体图、平面图和立面图保留原有滚轮缩放。移除下方可见的“投影”文字，保留有无障碍名称的正交/透视下拉框，取消标题间距并设为内容宽度，避免继承全宽后额外换行；透视状态显示“透视”。
- 变更：透视实体使用已安装的 Three.js 0.180.0 / WebGL 渲染，由 GPU 处理深度、遮挡与近远裁剪；复用共享模型、宿主空洞与网格三角化，缓存每个组件的网格，合批绘制不透明实体和边线，复用材质，导航时不重新构建网格或批次。SVG 保留标注和编辑手柄，指针拾取时按需刷新投影；不能创建 WebGL 上下文时仍可使用透视 SVG，支持上下文丢失后的恢复。切换到正交/曲线/空工程时隐藏 GPU 层，释放替换的几何及关闭时的 GPU 资源。透视移动/平面移动、刚体旋转和本地尺寸手柄使用射线反算；保留近裁剪、成品导出和原有工程/撤销语义。
- 变更：Three.js 运行库与完整 MIT 许可嵌入离线单页，另保留 third_party/THREE-LICENSE.txt，更新第三方说明、README、内置及外部教程，不依赖 CDN。保留工作区同期工具分组、多边形、集合、旋转灵敏度等修改。
- 影响文件：src/perspective.js、src/webgl-viewport.js、src/camera-navigation.js、src/app.js、src/ui-features.js、src/world-move.js、src/world-transform.js、src/render.js、src/render-features.js、src/view-features.js、src/advanced-render.js、src/editor.html、src/editor.css、src/help/content.json、tools/build.mjs、tests/verify-camera-navigation.cjs、tests/verify-spatial-update.cjs、tests/browser-camera-navigation.cjs、tests/browser-perspective.cjs、README.md、THIRD_PARTY_NOTICES.md、third_party/THREE-LICENSE.txt、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：本次 npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功，同步 8 节教程与 7 段离线媒体。npm test 全部 23 组应用回归通过，包含同期集合与多边形检查。最终 node tests/verify-camera-navigation.cjs 通过 180 组方向/俯仰/按键的真实相机坐标检查，兼查近大远小、投影/射线往返、轴与平面反算、近裁剪、前后遮挡拾取、自动透视、组合速度、保护条件、固定视角、正交缩放、速率上下限以及工程/历史/正交导出隔离。
- 验证：最终 node tests/browser-camera-navigation.cjs 通过真实 Chrome 的六向三维移动、右键转头/调速、透视普通滚轮及缩放按钮禁用、正交缩放保留、选择后 W/E 工具、Q 移除、文字/表单/弹窗和焦点保护；无页面异常或在线请求。最终 node tests/browser-perspective.cjs 通过前进靠近且放大、后退缩小且视口尺寸不变、GPU 画面与实际点击一致、透视世界轴移动/刚体旋转/本地尺寸及一次撤销、穿过近表面后坐标有限、真实 PNG/SVG 下载及切换视图隐藏 GPU 层；已查看接近前后、导出 PNG 和 400 实体截图，证据在 qa/camera-navigation/、qa/perspective/。
- 性能：最终真实 Chrome 的 400 个不透明实体、4800 个三角面场景，连续导航 1517 ms 绘制 90 帧，平均约 59.3 FPS，2 次绘制调用；期间 geometryBuilds 保持 424、sceneBuilds 保持 24，未重建几何或批次。这是本机无头 Chrome 的短时实测，不作为其他机器或复杂图稿的帧率承诺。
- 验证：node qa/perspective/inspect-toolbar.cjs 在 1600/1024/390px 检查可见文字不含“投影”、无障碍名称仍在、下拉框直接参与布局、页面无横向溢出；工具栏高度分别约 64.5/110.9/126.7px，已查看宽屏截图。首次检查发现下拉框继承全宽导致换行，设为内容宽度后复验通过。Node.js 检查全部教程步骤与快捷键在三处同步、正式种子仍为空、构建占位符移除且 Three.js/MIT 完整内嵌通过；本次源码和测试的 node --check、相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 验证说明：浏览器脚本初轮使用旧的隐藏 SVG 菜单入口，改为现有导出对话框格式选择后重跑通过；全套初轮的空间用例固定“空白点”在转向后可能命中组件，改为从当前场景确认空白位置，保留取消选择断言后重跑全套通过。Chrome 在授权的独立无头实例中运行，未操作日常浏览器配置。
- 未运行：Windows 重新封装与桌面 EXE 冒烟、手机真机、其他显卡/大型复杂图稿的长时性能和 GPU 内存压力测试；本次交付源码、教程与离线网页。

## 2026-10-30 · 微调未选择组件提示位置

- 变更：空间图右侧组件属性面板的“未选择组件”文字下移 .375rem（默认字号下约 6.6 像素），保留提示图标、分隔线和面板原有布局；无图稿提示和已选组件属性不受影响。
- 影响文件：src/endfield-shell.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本地截图与检查报告在 qa/inspector-empty-offset/。
- 验证：npm run build 成功；通过临时 Node.js/Playwright 脚本运行独立临时配置的真实 Chrome，检查 1440px、390px 深浅主题共四种布局，文字均下移约 6.6 像素、没有溢出，图标容器及面板标题位置保持不变；无图稿提示不应用偏移，无页面异常。已查看桌面浅色与窄屏深色截图。Chrome 首次沙箱内启动遇到 EPERM，获准独立启动后检查通过。
- 未运行：全套 npm test、实际导出下载、Windows 重新封装及桌面 EXE 冒烟；本次仅微调提示文字的 CSS 位置，未改模型、编辑交互或导出逻辑。

## 2026-10-30 · 统一楼层默认名称

- 变更：新建空间图的初始楼层默认名称改为 Base Floor，新增及复制楼层依次使用 Floor 1、Floor 2 等，跳过已有同名编号，避免删除中间楼层后再次新增时重名。旧版无楼层工程迁移时补建 Base Floor；已保存工程的楼层名称和用户自定义名称保持原样。同步内置及外部帮助并重建离线网页，保留工作区其他同期修改。
- 影响文件：src/model.js、src/app.js、src/help/content.json、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：本次 npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功；npm test 全部 23 组应用回归通过。
- 验证：PowerShell here-string | node 执行临时 Node.js/jsdom 专项检查通过，覆盖 Base Floor / Floor 1 / Floor 2、新增与复制、列表与属性面板名称一致、一次撤销重做、JSON 重载、删除中间层后新增避重名、旧工程及自定义名称保留、无楼层 v2 工程迁移且不修改输入、帮助三处同步及正式种子为空，无页面异常。node --check src/model.js、node --check src/app.js 和本次文件 git diff --check 通过，仅有既有 LF/CRLF 转换提示。
- 未运行：真实浏览器鼠标/视觉检查、实际文件下载、Windows 重新封装与桌面 EXE 冒烟；本次调整楼层默认命名及帮助文案，已通过构建产物的编辑器命令和整套自动回归验证。

## 2026-10-30 · 产品版本更新为 v1.2

- 变更：网页标题、页头版本标识及桌面窗口/关于对话框统一显示 v1.2；根包、锁文件根包和桌面包版本更新为 1.2.0。网页及桌面首次保存工程的建议文件名更新为“关卡设计工具箱_工程_v1.2.json”，同步发行文件名、发布标签、界面设计说明及现有测试的版本预期，并重建离线网页。工程 JSON 格式仍为 version: 7，保留现有暂存键及工作区其他改动。
- 影响文件：package.json、package-lock.json、desktop/package.json、desktop/main.cjs、src/editor.html、src/project-saving.js、README.md、docs/GitHub发布指南.md、docs/UI设计说明.md、tests/browser-ark-ui.cjs、tests/desktop-smoke.cjs、tests/browser-world-published-finish.js、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功，构建输出版本为 1.2.0；PowerShell here-string | node 执行临时 Node.js/jsdom 检查通过，覆盖四处包版本一致、构建页面标题与版本标识、文件选择器建议名和下载回退文件名、正式空种子及工程格式版本保持不变，无 jsdom 页面异常。desktop/main.cjs、src/project-saving.js 及三份修改的测试脚本均通过 node --check；本次文件 git diff --check 通过，仅有既有 LF/CRLF 转换提示。当前源码、桌面、测试及用户文档中的旧产品版本标识扫描无残留。
- 未运行：全套 npm test、真实浏览器视觉/文件下载检查、Windows 重新封装及桌面 EXE 冒烟；本次仅更新版本元数据、显示文案和默认文件名，已完成构建及相关运行时专项检查。

## 2026-10-30 · 透视大场景压力分析与渲染、拾取和缓存优化

- 变更：修复透视视图选中组件后每帧生成全图 SVG 导致的严重卡顿，每帧仅投影标注与所选实体及宿主空洞手柄；点击先用已缓存的世界包围盒筛选射线候选，再保留原有面片、孔洞及标注精确拾取，完整诊断场景按需缓存。投影面按组件一次分组，组件列表按宿主整理空洞，内容未变时复用列表 DOM 并更新选中/无障碍状态。
- 变更：几何缓存改为按活对象关联的 WeakMap，消除超过 512 件后的循环淘汰；冷构建只处理宿主及其开口，保留楼层、孔洞及物理变换失效。半透明实体使用现有 Three.js 的 RGBA 顶点属性合为单一批次，转头时按原有逐对象深度语义更新索引；平移不重新排序，替换几何和隐藏对象及时释放/清理。新增缓存、拾取和 GPU 资源诊断统计。高度参考线及内容范围改为逐点累计边界，修复 1200 个混合复杂组件触发大型数组参数展开调用栈溢出。
- 性能：相同 Chrome/RTX 3060/1600×1000 环境，400/1200/3000 件普通、半透明、五类混合共九组压力场景。3000 件普通组件选中转头从 1.4 提升到 60.7 FPS，P95 从 750.6 降至 16.8 ms，真实画布点击从 944 降至 44 ms；3000 件半透明从 1.6 提升到 55.9 FPS，绘制调用从 2922 降至 1 次；400 件混合从 3.2 提升到 60.2 FPS。原版在 1200 件混合场景处调用栈溢出，该轮未继续测原版 3000 件混合；优化后分别约 60.5/59.7 FPS，3000 件混合共 308400 个三角面。另测 3000 件混合空选/选中旋转楼梯各 15 秒，约 60.0/59.7 FPS，期间几何与批次构建计数不增长。首次复杂场景建场仍约 5.2 秒，完整诊断投影首次仍约 1.7 秒，已在报告披露。
- 影响文件：src/app.js、src/webgl-viewport.js、src/geometry-cache.js、src/render.js、src/render-features.js、src/view-features.js、src/component-list.js、package.json、tests/verify-geometry-cache.cjs、tests/browser-perspective-performance.cjs、tests/browser-perspective-caching.cjs、docs/透视视图性能分析.md、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本地报告、CPU profile、截图和下载证据在 qa/perspective-performance/、qa/perspective-caching/、qa/perspective/、qa/camera-navigation/、qa/component-list/。
- 验证：npm run build 成功；最终 npm test 全部 24 组通过，新增几何专项覆盖完整/局部文档一致性、实体/曲面/弯墙/孔洞/贯穿/切割内轮廓/集合、楼层和原地修改失效、800 件反复遍历缓存复用与同 ID 对象替换。node tests/browser-perspective-performance.cjs 的最终九组压力测试及 STUDIO_PERF_COUNTS=3000、STUDIO_PERF_KINDS=mixed、STUDIO_PERF_MS=15000、STUDIO_PERF_SELECTED_INDEX=4 的持续测试均通过，无页面异常或在线请求；保留 before-final/after-final CPU profile 与 JSON。初轮测试驱动的合成 pointerdown 无活动指针，后改为真实鼠标建立/结束手势，并断言组件仍处于视锥内，重新运行可比基线和最终测试，表格只使用修正后的结果。
- 验证：node tests/browser-perspective-caching.cjs 通过 17 次真实点击与完整场景拾取的对照；四个方位、四种透明度与原有逐对象 Three.js 画面比对，内部通道差不超过 2，最坏只有 26 个通道在抗锯齿边缘相差 3–5；12 次位置/可见性/透明度重建后 GPU 缓冲与可见对象缓存数量有界。像素检查初次使用所有通道差不超过 2 的阈值失败，经逐像素复核定位为抗锯齿边缘后，保留内部阈值并约束边缘误差及数量，重跑通过。
- 验证：node tests/browser-perspective.cjs、node tests/browser-camera-navigation.cjs、node tests/browser-component-list.cjs 均通过真实 Chrome 交互，覆盖透视世界移动/旋转/尺寸、单次撤销、近裁剪、六向导航和键盘保护、列表排序/取消/宿主空洞/暂存/窄屏/主题，及 PNG/SVG 实际下载；已查看 3000 件混合场景、透明场景及透视导出 PNG 证据。改动 JS 和新增测试的 node --check、本次 git diff --check 通过，仅有既有 LF/CRLF 提示。Chrome 使用独立临时配置，沙箱启动 EPERM 后获准独立启动。
- 未运行：Windows 重新封装/桌面 EXE 冒烟、其他显卡/手机、数千组件全选轮廓及长时间连续几何拖动、数千标注或更多图稿驻留的内存上限。本次复用现有 Three.js，无新增依赖，交付源码、测试、性能报告与重建离线网页。

## 2026-11-02 · 透视图选中组件时支持右键摄像机导航

- 变更：立体透视图选中组件后，按住右键可用 WASDQE 正常移动摄像机，保持当前选择及移动、旋转或大小工具；右键按住期间 W/E/R 不切换组件工具。松开右键立即停止选中状态下的导航，继续按住方向键产生的重复事件不会误切工具；松键后重新按 W/E/R 分别切换移动、旋转和调整大小。指针取消、丢失捕获、Esc 和窗口失焦会停止导航；鼠标移出画布后松开右键也能停止。右键导航后松开不弹菜单，普通右键单击仍可打开菜单。同步内置/外部教程并重建离线网页。
- 影响文件：src/camera-navigation.js、src/app.js、src/help/content.json、tests/verify-camera-navigation.cjs、tests/browser-camera-navigation.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、logs/CHANGELOG.md；本地浏览器证据在 qa/camera-navigation/。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。node tests/verify-camera-navigation.cjs 通过，新增三种组件工具下六向移动、选择/工具保持、右键松开及按键重复、指针取消/捕获丢失/失焦/Esc 停止和 W/E/R 恢复检查；npm test 全部 24 组通过。node tests/browser-camera-navigation.cjs 在独立临时配置的真实 Chrome 中通过，覆盖三种工具下右键六向导航、无鼠标位移时不弹菜单、保持方向键松开右键、画布外释放右键、W/E/R 恢复及原有导航/调速/缩放/输入保护，工程与历史不变且无页面异常或在线请求；首次沙箱内启动 EPERM，获准独立启动后通过。临时 Node.js 检查内置、Markdown、HTML 教程同步及正式空工程通过；本次应用/测试脚本 node --check 和 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：实际浏览器导出下载、Windows 重新封装和桌面 EXE 冒烟；本次调整摄像机与组件快捷键优先级，已运行完整自动回归和真实浏览器交互验证。

## 2026-11-02 · 移除立体图正交投影，固定使用透视

- 变更：删除立体图下方的正交/透视下拉框、切换事件与专用样式；进入立体图即启用透视，适应全图、聚焦所选、正面/左右观察、重置及从立面编辑返回均保持透视。俯仰统一为 -90°–90°，立体图普通滚轮和加减缩放继续禁用，保留 WASDQE、右键转头/调速及选中组件后的右键导航。平面图和立面图保留原有正交制图和滚轮缩放。同步内置/外部教程及 README，重建离线网页，保留工作区其他同期修改。
- 影响文件：src/app.js、src/camera-navigation.js、src/ui-features.js、src/perspective.js、src/editor.html、src/editor.css、src/help/content.json、README.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json；tests/verify-camera-navigation.cjs、tests/verify-min-pitch.cjs、tests/verify-world-move.cjs、tests/verify-solid-transform.cjs、tests/verify-grid-snapping.cjs、tests/fixtures/world-move-points.cjs 及四份 browser-perspective*/browser-camera-navigation.cjs 脚本；logs/CHANGELOG.md。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功；最终 npm test 全部 24 组通过。新增默认透视、入口移除、取景/预设/立面切换、SVG 透视回退及平面/立面缩放检查；原世界移动、尺寸和网格测试改用已知世界端点生成透视指针轨迹，保留原有坐标、固定角点、吸附及历史断言，并将尺寸轴退化用例的相机对准实际角点。初轮保留旧正交固定屏幕位移、0.5° 下限与拖动行程的测试预期失败，更新测试驱动和预期后整套复跑通过。
- 验证：node tests/browser-camera-navigation.cjs、node tests/browser-perspective.cjs 通过独立临时配置的真实 Chrome，覆盖默认透视、六向导航、选中状态右键导航/工具优先级、停止保护、平面/立面缩放、真实移动/旋转/尺寸及撤销、近裁剪、PNG/SVG 实际下载和 400 实体缓存导航；无页面异常或在线请求。已查看移除下拉框后的界面截图和导出 PNG，证据在 qa/camera-navigation/、qa/perspective/。Chrome 沙箱内首次启动 EPERM，获准独立启动后通过。临时 Node.js 检查帮助三处同步、生成页无投影下拉框、空种子和构建占位符通过；本次 14 份脚本的 node --check 与相关文件 git diff --check 通过，仅有既有 LF/CRLF 转换提示。
- 未运行：Windows 重新封装/桌面 EXE 冒烟、手机真机、独立透视缓存像素对照和大型场景长时压力测试；本次交付源码、教程与离线网页，已运行完整自动回归及相关真实浏览器交互和导出检查。


## 2026-11-02 · 修复完全包裹组件的差集挖空

- 变更：差集不再跳过完全被其他组件包裹的运算对象。所选组件始终用原始体积相互扣除：删除被包裹的小组件，同时从大组件中移除对应材料，形成内部空腔、表面凹槽或贯穿孔；交换组件顺序、整体旋转、多层包裹及与局部重叠混合时保持一致。保留来源 ID、楼层、颜色和一次撤销/重做语义，保存后可继续参与集合运算。同步工具提示、内置与外部教程，重建离线网页，保留工作区同期透视视图改动。
- 影响文件：src/set-geometry.js、src/usage-help.js、src/help/content.json、tests/verify-sets.cjs、tests/browser-sets.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；浏览器截图、实际导出及报告在 qa/sets/。
- 验证：新增包裹用例在旧构建上复现失败；npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。node tests/verify-sets.cjs 通过，新增四种内部/共面切除形态 × 正反顺序 × 整体旋转、嵌套/混合三组件、JSON 重载后重新求交为空，以及三视图差集、单次撤销/重做和选择检查。
- 验证：npm test 初轮前 10 组通过，在世界轴移动的旧透视指针测试驱动处中断；工作区同期更新驱动后，本次单独 node tests/verify-world-move.cjs 复跑通过，再以 PowerShell foreach 顺序执行余下 13 个 tests/verify-*.cjs 均通过，本次最终覆盖全部 24 组回归。分段结果见 qa/sets/remaining-regressions.json；未将初轮 npm test 记录为整套成功。
- 验证：node tests/browser-sets.cjs 在独立临时配置的真实无头 Chrome 中通过，覆盖真实组件列表 Ctrl 多选与集合菜单、撤销/重做/暂存重载、8 种视口与主题，以及部分重叠、内部空腔、贯穿孔三种场景各 PNG/SVG/OBJ/FBX 共 12 个实际下载。Three.js 独立读取器确认 OBJ/FBX 体积、空腔六向内壁位置和朝向空腔的法线、贯穿方向没有残留表面及外部材料保留；无页面异常或在线请求。已查看贯穿孔的立体界面截图及实际导出 PNG。Chrome 首次沙箱启动 EPERM，获准独立启动后通过。
- 验证：临时 Node.js 检查教程三处同步、正式种子为空及 12 个导出文件存在通过；本次源码/测试的 node --check 和相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：Windows 重新封装及桌面 EXE 冒烟、手机真机与大型复杂集合性能压力；本次交付修复源码、回归、同步教程和离线网页。

## 2026-11-03 · 修复标记字号退格导致组件误删

- 变更：标记字号输入框补齐模型已有的 8–200 范围约束。将默认字号 16 退格成 1 时，沿用属性输入的范围处理，避免校验失败重建面板并丢失焦点；可继续退格清空、重复按 Backspace/Delete 和重新输入字号，不再触发组件删除。保留单选、多选和一次输入对应一次撤销/重做的行为，明确聚焦画布后仍可用 Backspace 删除所选组件。保留工作区其他同期修改并重建离线网页。
- 影响文件：src/app.js、tests/verify-property-inspector.cjs、tests/browser-marker-font-size.cjs、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本地浏览器证据在 qa/marker-font-size/。
- 验证：新增真实浏览器回归在旧构建上复现首次 Backspace 后字号仍为 16 的失败；npm run build 成功。node tests/verify-property-inspector.cjs 通过，新增单个标记、多个标记、标记与文字混选的中间数字、空输入、焦点/输入节点保持、删除键保护、范围和历史检查。node tests/browser-marker-font-size.cjs 使用独立临时配置的真实无头 Chrome 通过，覆盖空间三视图、曲线图、标记多选的实际点击与键盘输入、连续/重复 Backspace、全选 Delete、空值失焦恢复、8–200 模型范围、一次撤销/重做和画布删除快捷键；无页面异常或在线请求。沙箱内 Chrome 启动 EPERM，获准独立启动后完成复现与修复验证；已查看截图及报告。src/app.js 与两份测试脚本的 node --check 通过。
- 未运行：npm test 全套应用回归、实际导出下载、Windows 重新封装和桌面 EXE 冒烟；本次仅补齐标记字号控件约束，已运行对应属性面板回归与真实浏览器输入验证。

## 2026-11-03 · 精简变换栏单位并居中标题

- 变更：移除组件属性“变换”栏中位置、旋转、大小下方的 cm、度、cm 小字，将三个标题改为单行并与对应 XYZ 输入框垂直居中；单选、多选共用相同布局。保留工作区其他同期修改并重建离线网页。
- 影响文件：src/property-inspector.js、src/editor.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次浏览器截图及报告在 qa/property-inspector/。
- 验证：npm run build 成功；node tests/verify-property-inspector.cjs 通过；node tests/browser-property-inspector.cjs 在独立临时配置的真实无头 Chrome 中通过，覆盖单选/多选输入、三视图、撤销重做和 12 种窗口宽度/主题组合，无页面异常或在线请求。已查看 1440px 浅色和 390px 深色截图，确认单位小字已移除、标题与输入行居中且无溢出。Chrome 沙箱内首次启动 EPERM，获准独立启动后通过。node --check src/property-inspector.js 和相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：npm test 全套应用回归、实际导出下载、Windows 重新封装及桌面 EXE 冒烟；本次只调整变换栏的文字与布局。


## 2026-11-03 · 楼梯改用拖拽范围放置

- 变更：楼梯与爬梯改为和平面矩形相同的左键按下、拖出范围、松开创建，平面图中的占地尺寸跟随拖拽范围，Shift 可约束正方形；旋转楼梯在平面图中始终按正圆占地创建，无需按 Shift，保留内外半径比例。立面图保留创建入口，拖拽确定可见宽度和起止高度，左右立面使用对应朝向。取消原先随鼠标移动的固定尺寸楼梯虚影与单击放置，改用矩形/圆形轮廓预览；保留标记的单击放置。
- 变更：三类楼梯复用创建端点吸附、网格与 Ctrl/Command 暂停、连续创建、单击返回选择及一次撤销/重做；Esc、右键、指针取消、切换工具/视图/楼层/图稿会取消未完成的创建。同步工具提示、内置与外部教程，移除已过时的单击放置动画；教程生成脚本按实际章节及演示数量报告结果。新增独立楼梯交互回归并接入 npm test，更新原有网格、单梯段、楼层配色及工具菜单的创建手势样例。保留工作区其他同期修改。
- 影响文件：src/interactions.js、src/app.js、src/move-snapping.js、src/usage-help.js、src/help/content.json、package.json、tools/build-manual.py；tests/verify-stair-placement.cjs、tests/browser-stair-placement.cjs、tests/verify-grid-snapping.cjs、tests/verify-v10.cjs、tests/browser-floor-colors.cjs、tests/browser-tool-groups.cjs；docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功，生成 8 节说明与 6 段当前适用的离线演示。npm test 启动时包含的 25 组回归全部通过；新增 node tests/verify-stair-placement.cjs 单独通过并已加入后续 npm test（现共 26 组），覆盖四个拖拽方向、矩形/正圆与 Shift、楼层高度、预览、连续创建、六种取消路径、单击选择、一次撤销/重做、JSON，以及左右立面宽度/升高/位置。新增用例起初放在原空间回归中触发其 80 条历史上限，改为独立上下文后通过，原空间回归保持原样。网格回归覆盖平面/立面及 1/10/75/250/1000 单位网格和 Ctrl 精确尺寸。
- 验证：node tests/browser-stair-placement.cjs、node tests/browser-floor-colors.cjs、node tests/browser-tool-groups.cjs 均通过独立临时配置的真实无头 Chrome，覆盖实际菜单与鼠标拖拽、轮廓预览、正圆、连续创建、取消、撤销重做、网格/Ctrl、立面、窄屏、楼层配色和键盘/触屏菜单；无页面异常或在线请求。沙箱内首次启动 Chrome 遇到 EPERM，获准独立启动后执行；初轮专项驱动的空白立面取景、踏步包围盒高度预期和窄屏工具面板入口已修正后复跑通过。已查看正圆预览、楼梯成品和窄屏旋转楼梯截图，证据在 qa/stair-placement/、qa/floor-colors/、qa/tool-groups/。
- 验证：本次相关 JS 的 node --check、相关文件 git diff --check、内置/Markdown/HTML 放置说明一致性、旧动画入口移除和正式空种子检查通过，仅有既有 LF/CRLF 提示。
- 未运行：实际浏览器 PNG/SVG 文件下载、Windows 重新封装及桌面 EXE 冒烟；本次改变创建手势，未调整导出格式或桌面程序。


## 2026-11-03 · 楼层数字快捷键、多选与拖动排序

- 变更：空间图支持数字键 1–9 切换楼层列表第 1–9 层，0 切换第 10 层，兼容开启 Num Lock 的数字小键盘；按当前列表顺序对应，缺少目标楼层时不响应。复用楼层点击的切换与整层组件选择行为，取消未完成的绘制或拖动；输入框、文字及楼层改名、中文输入、组合键、重复按键和对话框期间不误切换。
- 变更：楼层列表支持 Ctrl / Command 点击多选或取消单层、Shift 连续范围选择及收缩、Ctrl / Command＋Shift 追加范围；多选用于批量调整列表顺序，保留当前编辑楼层与画布组件选择，普通点击或数字快捷键恢复单层选择。按住楼层名称可单层或批量拖动，所选楼层保持相对顺序；复用组件列表的浮层、插入线和边缘自动滚动，支持 Esc、移出列表松开、指针取消/丢失捕获、切换图稿/视图及窗口失焦取消。排序只改 floors 数组顺序，保留楼层 ID、名称、高度、可见性、配色、组件与宿主空洞归属、当前楼层和画布选择；一次撤销/重做并随 JSON 和自动暂存保存，校验失败完整回滚。
- 变更：按用户要求撤回本次数字角标及楼层排版调整，保留原有楼层 DOM 内容与现有样式，只增加不可见的操作/无障碍属性和手势行为；没有新增楼层 CSS。同步内置/外部说明并重建离线网页，保留工作区同期其他改动。
- 影响文件：src/floor-list.js、src/app.js、src/help/content.json、tools/build.mjs、package.json、tests/verify-floor-list.cjs、tests/browser-floor-list.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本地浏览器报告与截图在 qa/floor-list/，组件回归证据在 qa/component-list/。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。node tests/verify-floor-list.cjs 通过，覆盖数字/小键盘、输入及 IME 保护、三视图、Ctrl/Shift/Command 范围与非连续批量排序、预览不改数据、当前选择保持、单次历史、无变化不入历史、取消/回滚及 JSON。npm test 本次启动时列出的 25 组全部通过；工作区同期新增的 node tests/verify-stair-placement.cjs 另行运行通过，包括楼层切换时取消创建。
- 验证：node tests/browser-floor-list.cjs 和 node tests/browser-component-list.cjs 在独立临时配置的真实无头 Chrome 中通过，覆盖真实数字键、Chrome 协议发送开启 Num Lock 的小键盘事件、输入/对话框保护、Ctrl/Shift 多选和范围收缩、单层/多层真实拖动、取消/撤销/重做、改名及可见性、JSON/自动暂存重载、30 层自动滚动和桌面/390px 窄屏的深浅主题；无页面异常或在线请求。Chrome 沙箱内首次启动 EPERM，获准独立启动；修正测试脚本的变量重名及 Playwright Numpad2 默认映射为 ArrowDown 的驱动预期后，最终浏览器检查通过。已查看桌面浅色和窄屏深色截图，确认未添加数字角标或改变楼层排版。
- 验证：本次新增/修改的应用和测试脚本 node --check、相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示；临时 Node.js 检查内置/Markdown/HTML 帮助同步、正式空种子、构建占位符清理，以及未添加楼层角标/排版包装/楼层 CSS 均通过。
- 未运行：本次真实浏览器导出文件下载、Windows 重新封装及桌面 EXE 冒烟；本次交付源码、回归、教程和离线网页，未更改导出或桌面封装逻辑。

## 2026-11-03 · 统一立体图移动、旋转与大小工具中心

- 变更：立体视图的 W 移动、E 旋转、R 大小主手柄统一使用组件本地包围框中心，不再分别取屏幕左下顶点、世界包围框中心和所选角点；倾斜实体旋转及切换视角后仍保持同一中心。多选移动与旋转共用整体世界包围框中心。大小的本地 X/Y/Z 轴围绕中心向两侧伸缩、中心固定；包围框角点仍支持直接拖动并固定对角点，点击角点只保留角点高亮，不再改变主轴位置。沿用网格/Ctrl、圆形约束、宿主空洞与编组标注、单次撤销重做及取消流程。同步状态提示、内置与外部教程，重建离线网页，保留工作区其他同期修改。
- 影响文件：src/world-move.js、src/world-transform.js、src/app.js、src/usage-help.js、src/help/content.json、tests/fixtures/world-move-points.cjs、tests/verify-solid-transform.cjs、tests/verify-grid-snapping.cjs、tests/browser-solid-transform.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次浏览器截图与报告在 qa/solid-transform/、qa/perspective/。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。node tests/verify-world-move.cjs、node tests/verify-grid-snapping.cjs、node tests/verify-solid-transform.cjs 通过；新增六类实体的倾斜/不对称轮廓/非零楼层、三个相机方位、W/E/R 与角点选择的中心一致性、旋转后中心保持及三轴尺寸中心固定检查，保留固定对角点、宿主、历史、取消、JSON 与导出排除断言。透视手势驱动改为从中心世界坐标生成轨迹，修正旧角点用例复用已重绘 DOM 节点及相机未重新取景的问题后复跑通过。
- 验证：两次 npm test 在工作区同期摄像机按钮/速率文案与回归预期尚未同步时中断；相关源码、构建及测试同步后，单独 node tests/verify-camera-navigation.cjs 通过。随后单独运行立体变换，并以 PowerShell foreach 顺序执行变换吸附、正交尺寸、网格、属性、组件列表、楼层列表、发布内存、网格导出、切割、集合、多边形和几何缓存回归；组件列表的双击改名断言首轮失败，单独 node tests/verify-component-list.cjs 复跑通过，未改动该测试或列表实现。本次与前段已通过的回归合计覆盖当前 npm test 的全部 25 组，按分段通过记录，不将中断的 npm test 写为整套成功。
- 验证：node tests/browser-solid-transform.cjs 在最终重建网页上通过独立临时配置的真实 Chrome，覆盖实际 W/E/R 切换、主手柄中心一致、旋转/中心轴与角点拖动、一次撤销重做/Esc、宿主、锁定、输入及 JSON/三视图和 SVG 手柄排除。node tests/browser-perspective.cjs 通过真实移动/旋转/大小、近裁剪、400 实体缓存导航和 PNG/SVG 实际下载，无页面异常或在线请求。Chrome 首次沙箱启动 EPERM，获准独立启动后通过；已查看 W/E/R 三张中心截图及实际导出 PNG。
- 验证：临时 Node.js 检查内置/Markdown/HTML 的立体变换教程同步、离线演示资源、正式空种子及构建占位符展开通过；本次八份源码/测试的 node --check 与相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：Windows 重新封装与桌面 EXE 冒烟、手机真机；本次交付源码、回归、同步教程与离线网页。

## 2026-11-03 · 浏览器重启后恢复工程保存位置

- 变更：Chrome、Edge 首次保存成功后，将文件句柄与当前有效暂存工程关联并保存在本机 IndexedDB；关闭浏览器、重新打开并恢复工程后，保存按钮及 Ctrl/Command＋S 继续更新原文件。仅在用户保存时按需申请原文件写入权限，拒绝授权时保留编辑内容与原文件，允许再次保存重试。旧版本未持久保存文件关联，更新后的首次保存仍需选择一次原文件。
- 变更：关联按既有网页暂存键隔离，不写入工程 JSON 或撤销历史；载入另一工程、无有效暂存或暂存损坏时不复用旧目标。保存等待启动关联恢复，旧异步恢复/写入完成不会绑定到新工程；文件移动或删除时保留工程并提示重新选择。关联存储不可用时仍可保存文件并提示重开需重新选择，当前页面可继续快速保存。同步内置/外部教程及 README，重建离线网页，保留工作区其他同期修改。
- 影响文件：src/project-saving.js、src/app.js、src/help/content.json、tests/browser-project-saving-restart.cjs、README.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次报告在 qa/project-saving-restart/、qa/project-saving/。
- 验证：新增重启用例在旧构建上复现重新弹文件选择器的失败。npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 最终成功，初次写 HTML 遇到临时 OSError，重跑后两份说明生成成功。node tests/browser-project-saving-restart.cjs 最终通过 10 组检查，覆盖真实 Chrome 完整进程关闭/重启、IndexedDB 结构化克隆真实 OPFS 文件句柄及写入、原文件覆盖、权限重授/拒绝重试、恢复延迟、原文件删除、载入新工程的异步冲突、关联存储丢失、路径隔离、损坏暂存和存储失败；另覆盖 JSON 不含目标和撤销/重做保留目标，无页面异常。初轮 OPFS 使用 file 来源受浏览器限制，驱动改为仅监听本机的临时网页服务；删除文件用例暴露 createWritable 可重建文件，补充写入前 getFile 存在检查后复跑通过。选择器与权限响应由测试控制，文件句柄、浏览器存储和写入为真实实现。
- 验证：node tests/browser-project-saving.cjs 在最终构建上通过，覆盖真实 Chrome 编辑/快捷键/下载回退和真实 Electron IPC、沙箱及 JSON 写盘，原生对话框选择使用测试替身。浏览器首次沙箱启动 EPERM，获准使用独立测试配置启动后通过。npm test 启动时列出的 25 组全部通过；工作区同期新增的 node tests/verify-stair-placement.cjs 另行运行通过。本次应用/新增测试的 node --check、相关文件 git diff --check 通过；临时 Node.js 检查内置/Markdown/HTML 保存教程同步、正式空工程及构建占位符清理通过。
- 未运行：人工操作原生文件选择器与权限弹窗后的外部文件跨重启保存、真实 Edge、Windows 重新封装及发布 EXE 冒烟；本次交付浏览器保存修复、回归、同步教程与离线网页，桌面版跨重启保存位置行为保持原样。


## 2026-11-03 · 立体图右下角显示并调节摄像机速率

- 变更：将立体图右下角的“透视”替换为摄像机移动速率数字，以 m/s 度量但不附单位，默认显示 6；整数不补小数零，小数四舍五入到小数点后一位（例如 7.5、9.4），显示舍入不影响实际移动精度。加减按钮与右键＋滚轮共用同一速率，每次乘以或除以 1.25，保留现有 0.1–1000 m/s 范围；达到上下限时禁用对应按钮，反向仍可调节。SVG 与 WebGL 共用显示更新，调速不改变相机位置、视野、组件选择、工具、工程数据或撤销历史；平面图和立面图仍显示缩放百分比并用加减按钮缩放。同步控件提示、内置/外部教程并重建离线网页，保留工作区同期修改。
- 影响文件：src/camera-navigation.js、src/app.js、src/webgl-viewport.js、src/editor.css、src/help/content.json、tests/verify-camera-navigation.cjs、tests/browser-camera-navigation.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次浏览器截图与报告在 qa/camera-navigation/。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。node tests/verify-camera-navigation.cjs 通过，覆盖按键实际位移、按钮和滚轮同步、m/s 纯数字及小数舍入、上下限、选中组件与工具保留、两种正交视图缩放，以及工程/历史/导出隔离。
- 验证：node tests/browser-camera-navigation.cjs 在独立临时配置的真实无头 Chrome 中通过，覆盖 WebGL 速率显示、实际移动、右键滚轮、按钮点击与 Enter 激活、视图切换、速度上下限及 1600px/390px × 深浅主题布局；无页面异常或在线请求。已查看桌面默认值及窄屏最大值截图，确认无单位、无溢出。Chrome 沙箱内首次启动 EPERM，获准独立启动后执行；初轮浏览器测试在新增按钮操作后因测试鼠标仍停在按钮上而未进入画布，补齐鼠标返回画布后通过。
- 验证：npm test 初轮前三组通过，在 verify-v10.cjs 的既有双击改名计时断言处中断；本次单独重跑 node tests/verify-v10.cjs 通过，摄像机回归单独通过，再用 PowerShell 顺序运行余下 21 组回归全部通过，最终分段覆盖当前全部 26 组（含同期新增的楼梯放置与楼层列表检查）；未将初轮 npm test 记录为整套成功。分段结果见 qa/camera-navigation/remaining-regressions.json。
- 验证：临时 Node.js 检查内置与外部教程同步、正式种子为空及构建插入点已展开通过；src/app.js、src/camera-navigation.js、src/webgl-viewport.js 和两份摄像机测试的 node --check 通过；相关源码、测试和日志的 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：本次真实浏览器导出下载、Windows 重新封装与桌面 EXE 冒烟、手机真机；本次交付源码、同步教程与离线网页。

## 2026-11-03 · 将变换分组的大小标签改为缩放

- 变更：属性面板“变换”分组中的“大小”改为“缩放”，同步分组的无障碍名称和内置、外部教程中的对应名称；数值仍表示组件本地轴的长宽高。重建离线网页，保留工作区已有修改。
- 影响文件：src/property-inspector.js、src/help/content.json、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；node tests/verify-property-inspector.cjs 通过；node --check src/property-inspector.js 通过。临时 Node.js/jsdom 检查实际渲染标签及 aria-label 为“缩放”、教程同步和左侧“大小”工具名称保持原样，通过。npm run manual 因系统 Python 为 Microsoft Store 占位入口而失败，改用 bundled Python 执行 tools/build-manual.py 成功。
- 未运行：整套 npm test、真实浏览器及 Windows 封装/桌面检查；本次仅修改属性面板文案，已运行对应属性回归并同步网页及教程。

## 2026-11-03 · 回退变换分组标签改名

- 变更：按用户要求撤回上一条“大小”改为“缩放”的文案变更，恢复属性面板的“大小”标签及无障碍名称，恢复对应教程原文并重新生成外部教程和离线网页。仅撤回本次文案，保留工作区同期新增的缩放字段及其他实现；历史日志保留。
- 影响文件：src/property-inspector.js、src/help/content.json、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功；node --check src/property-inspector.js 通过。临时 Node.js 文本检查源码及构建网页的标签恢复为“大小”，内置帮助及 Markdown/HTML 教程恢复对应原文，通过；相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 验证限制：临时 jsdom 检查在选中实体时因工作区同期缩放实现调用尚不存在的 StudioModel.objectScale 而失败，未完成实际 DOM 标签验证；保留该同期实现，未越界修复或撤销其他任务代码。属性面板完整回归、整套 npm test、真实浏览器及 Windows 封装/桌面检查未运行，此次仅回退文案。


## 2026-11-03 · 撤回矩形圆形 Blockout 参数改造

- 变更：按用户要求撤回本次尝试新增的独立 Size、缩放倍率、尺寸锚点、矩形/圆形切换、正圆约束和可配置分段，以及相应模型校验、几何与交互改造；删除本次新增的模型模块和临时专项测试，恢复原有尺寸、圆形采样及轮廓转换逻辑。保留工作区此前及同期其他修改，包括当前“大小”标签和墙壁操作调整，并重新生成离线网页。
- 影响文件：src/property-inspector.js、src/app.js、src/interactions.js、src/advanced-interactions.js、src/curved-geometry.js、src/world-transform.js、src/grid-snapping.js、src/editor.css、tools/build.mjs、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次临时 src/blockout-model.js 和 tests/verify-blockout.cjs 已删除。
- 验证：撤回后 npm run build 成功；node tests/verify-property-inspector.cjs 通过，覆盖共有属性、尺寸精确输入、宿主空洞、撤销重做、三视图及数值拖动。node --check src/property-inspector.js、node --check src/interactions.js 和相关源码 git diff --check 通过，仅有既有 LF/CRLF 提示。Node.js 残留检查确认相关源码、构建清单、生成应用及临时文件均无本次实现；首次检查误匹配内嵌 Three.js 自带的 radialSegments，排除该第三方字段后通过。
- 验证记录：撤回前的临时 Blockout 专项测试在导出结构断言中引用不存在的 positions 字段而失败，未将该测试视作通过；对应临时测试与实现已一并撤回。
- 未运行：撤回后的整套 npm test、真实浏览器及导出下载、Windows 重新封装与桌面冒烟；本次按要求恢复原有功能并完成针对性回归。


## 2026-11-03 · 墙壁改为悬停组件边缘并点击放置

- 变更：平面图点击“墙壁”进入持续放置状态，鼠标靠近当前楼层可见且未锁定实体的直边时，以黄色线和端点高亮整条边；单击沿整条边生成独立墙壁，墙根位置、长度、方向与高度准确跟随源边缘，支持旋转、倾斜和凹多边形。保留楼层默认配色，默认墙高 180、厚度 18；沿边放置不对源边缘做网格取整。平面、墙壁、楼梯、爬梯、旋转楼梯的直边及集合实体边缘复用现有几何；圆形、椭圆和曲线段不作为直边，被其他实体遮挡的边缘、隐藏/锁定实体和其他楼层不可放置。
- 变更：取消墙壁原先拖出占地矩形的入口；空白或组件内部点击不创建并保持放置状态，可连续点击其他边缘。按下时不改工程，左键松开才提交；拖动、Esc、右键、指针取消/丢失捕获、失焦和切换工具/视图/楼层/图稿会取消待放置操作。每面墙壁只有一条撤销记录，失败时恢复工程、原选择和最近创建状态；高亮不进入 SVG 成品。同步按钮提示、README、内置与外部教程，重建离线页面；保留工作区同期其他修改。
- 影响文件：src/wall-placement.js、src/app.js、src/interactions.js、src/usage-help.js、src/help/content.json、tools/build.mjs、package.json、README.md；tests/verify-wall-placement.cjs、tests/browser-wall-placement.cjs、tests/verify-v9.cjs、tests/verify-spatial-update.cjs、tests/browser-floor-colors.cjs；docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。最终 npm test 的 27 组回归全部通过，完整输出在 qa/wall-placement/regressions.log；首轮曾在工作区同期临时属性面板依赖未同步时因 M.objectScale 缺失中断，同期实现撤回并重新构建后复跑通过。最终 node tests/verify-wall-placement.cjs 另行通过，覆盖四边、旋转/倾斜、凹轮廓、非零楼层、精确端点/网格、连续创建、遮挡与可见性/锁定、六类实体、缩放命中阈值、取消、一次历史、JSON、三视图、导出辅助线排除及失败后原选择恢复。
- 验证：node tests/browser-wall-placement.cjs 和 node tests/browser-floor-colors.cjs 通过独立临时配置的真实无头 Chrome，覆盖实际工具点击、鼠标悬停与点击松开、旋转边缘准确对齐、连续放置、撤销重做、空白/内部点击、取消、可见性/锁定、楼层配色与暂存重载和 390px 窄屏，无页面异常或在线请求。Chrome 首次沙箱启动 EPERM，获准独立启动后执行；初轮浏览器驱动误将成品 data-wall-edges 匹配为辅助线，并遗漏窄屏工具面板切换，修正驱动后最终通过。已查看桌面边缘高亮、旋转墙壁和窄屏高亮截图，证据在 qa/wall-placement/ 和 qa/floor-colors/。
- 验证：相关应用和测试 JS 的 node --check、相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示；临时 Node.js 检查源码/内置/Markdown/HTML 说明同步、帮助媒体存在、正式种子为空、构建插入点展开以及墙壁构建/回归入口唯一接入通过。
- 未运行：本次真实浏览器 PNG/SVG 下载、Windows 重新封装与桌面 EXE 冒烟、手机真机；本次交付源码、测试、同步教程和离线网页。

## 2026-11-03 · 修复立体图路线选中掉帧和底部绘制提示遮挡

- 变更：立体图选中路线时复用 SVG 标注场景绘制选中轮廓与节点，不再因路线可编辑而逐帧构建整幅实体 SVG 场景；文字、标记、路线的变化只更新标注，不再重建未改变的 GPU 实体批次。路线节点拖动时按鼠标射线候选即时获取实体表面，保留抬高平台、宿主空洞与下层表面的正确贴面行为，以及节点增删、锁定、取消和撤销重做。
- 变更：将画布底部绘制提示和相机控制栏放入同一个纵向布局容器，绘制提示与“完成绘制／取消”位于相机栏上方；明确 GPU、SVG 和界面层级，保留画布和控件的指针操作。同步内置、Markdown 和 HTML 路线说明，重建离线网页；保留工作区同期其他功能修改。
- 影响文件：src/webgl-viewport.js、src/app.js、src/editor.html、src/editor.css、src/help/content.json、tests/browser-route-selection.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次专项报告与截图在 qa/route-selection/，透视导出证据在 qa/perspective/。
- 验证：新增 node tests/browser-route-selection.cjs 在修复前的构建上复现失败：400 实体场景在路线选中导航的 33 帧中累计投影 13200 个实体，约 21.5 FPS；绘制提示与相机栏重叠，两个按钮均无法命中。最终在最新离线页面的独立真实 Chrome 上通过，400 实体导航 76 帧只处理路线标注、实体 SVG 投影数为 0，约 56.4 FPS，GPU 几何及批次未重建，工程与历史保持一致；该帧率仅为本机测试场景测量，不代表所有工程或设备。
- 验证：专项真实鼠标操作通过抬高表面与空洞下层贴面、一次撤销/重做、Esc 取消、插入中点、Delete、锁定及三视图；1600px/390px × 深浅主题下提示与相机栏不重叠，按钮在屏幕内且可实际点击完成/取消，创建仅提交一次历史。已查看桌面修复前后和窄屏深色截图。初轮专项驱动使用超限画布夹具、并遗漏撤销后重新选择的现有语义，修正夹具和驱动后最终通过；Chrome 首次沙箱启动 EPERM，获准使用独立临时配置后执行。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。npm test 首轮因工作区同期临时属性实现依赖缺失的 StudioModel.objectScale 中断，同期实现撤回并重新构建后，本次完整复跑的 27 组全部通过。node tests/browser-perspective.cjs 通过，覆盖真实 GPU 命中、移动/旋转/尺寸、近裁剪、400 实体缓存导航、视图切换和实际透视 PNG/SVG 下载，无页面异常或在线请求；本次路线专项同样无页面异常或在线请求。
- 验证：src/app.js、src/webgl-viewport.js 和 tests/browser-route-selection.cjs 的 node --check 通过；相关源码、教程、测试与日志的 git diff --check 通过，仅有既有 LF/CRLF 提示。临时 Node.js 检查最新网页及两份外部教程包含当前路线说明、构建插入点已展开、正式种子为空，通过。
- 未运行：Windows 重新封装和发布 EXE 冒烟、手机真机；本次交付源码、专项回归、同步教程和离线网页，390px 检查使用真实 Chrome 的窄视口。

## 2026-11-03 · 墙壁与梯子合并为建筑类，集合类更名数学类

- 变更：左侧绘图工具新增“建筑”分组，将原独立墙壁入口和原“梯子”菜单中的楼梯、爬梯、旋转楼梯合并到同一菜单；使用建筑图标，沿用现有展开、键盘导航、选中高亮、菜单项单选及视图可用性。“集合”分组显示名称改为“数学”，保留交集、差集操作。同步内置与外部使用说明并重新生成离线网页；保留工作区其他已有修改。
- 影响文件：src/editor.html、src/help/content.json、tests/browser-tool-groups.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；浏览器证据在 qa/tool-groups/。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功；node tests/verify-sets.cjs、node tests/verify-wall-placement.cjs、node tests/verify-stair-placement.cjs 全部通过。node --check tests/browser-tool-groups.cjs 及相关文件 git diff --check 通过，仅有 LF/CRLF 提示。临时 Node.js 检查构建菜单的四个建筑工具、唯一墙壁入口、旧梯子分组移除、所有教程步骤同步、正式空种子与构建占位符展开，通过。
- 验证：node tests/browser-tool-groups.cjs 最终通过真实无头 Chrome 的鼠标悬停/点击、键盘导航与墙壁选择、菜单高亮/焦点、触屏、九种原有分组工具真实创建、历史隔离、三视图/曲线可用性、42 组窗口尺寸/深浅主题布局及减少动效检查，无页面异常或在线请求；已查看 390px 浅色建筑菜单截图，四个条目完整可见。沙箱内 Chrome 首次启动 EPERM，获准独立临时配置启动后继续；旧测试通过欢迎页创建图稿时被画布遮挡，初始化改用已有 createDocument 接口后完整通过，菜单操作仍使用真实输入。
- 未运行：整套 npm test、此次真实浏览器导出下载及 Windows 重新封装/桌面冒烟；本次仅调整工具分类与名称，已运行对应回归和真实菜单检查。

## 2026-11-03 · 使用说明动图更新为当前版本界面

- 变更：以当前 v1.2 黑黄界面重新录制切割、楼梯与标记、轮廓与大小、文字与路线、立体移动与复制、曲线事件、保存与导出七组真实浏览器操作，替换旧版蓝白 UI 及菜单过时的动图和 PNG 封面。统一为 1152×800，保留逐步提示、鼠标指针、循环播放和按需解码；恢复“放置楼梯与标记”章节的演示，展示当前“建筑”菜单下拖拽创建梯子与“标注”菜单下点击放置标记。同步内置帮助、外部 Markdown/HTML 说明及离线网页；保留工作区其他已有修改。
- 变更：更新录制与编码工具，移除历史工作目录和仅支持两组动图的限制，支持七组独立重录、真实操作结果检查、共享 GIF 调色板及播放验证；录制使用独立临时 Chrome 配置，示例仅用于录制，不写入正式启动种子。保存演示使用应用现有 JSON 下载回退，不模拟原生文件选择器。
- 影响文件：src/help/*.gif、src/help/*.png、src/help/content.json、tests/record-help-demos.js、tools/encode-help-demos.py、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；录制帧、前后对照、操作与播放报告位于 qa/help-ui/。
- 验证：node tests/record-help-demos.js 最终成功录制全部七组共 197 张实际截图，操作断言通过，无页面异常或在线请求。初次沙箱内 Chrome 启动 EPERM，经自动审批允许独立临时配置启动后继续；初轮驱动因组件列表只选择单件而未复制整组，以及工具栏选择器过时而中断，修正录制夹具的整组选择及实际选择器后完整重录通过，未修改应用交互。
- 验证：使用 bundled Python 执行 tools/encode-help-demos.py 成功，七组 GIF 的尺寸、多帧、循环、总时长及 PNG 封面检查通过；已查看新旧总览、立体复制与导出实际录制画面。npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功，生成八章、七组内嵌离线动图。
- 验证：node tests/record-help-demos.js --verify 通过真实无头 Chrome 检查内置与独立 HTML 的全部七组 GIF/封面字节与源文件一致、实际画面随播放变化、单组播放、停止恢复封面、关闭帮助停止播放，以及 1440px/390px 布局，无页面异常或在线请求。node tests/verify-release.cjs、node --check tests/record-help-demos.js、录制/编码工具 git diff --check 通过；临时 Python 检查七组 Markdown 媒体引用、全部 GIF/PNG 尺寸、正式种子为空及构建占位符展开通过。
- 未运行：整套 npm test、Windows 重新封装及桌面 EXE 冒烟、手机真机；本次仅更新帮助媒体、对应说明与录制工具，未修改应用实现。系统 python 为 Microsoft Store 占位入口，教程与编码使用实际 bundled Python 执行。

## 2026-11-03 · 统一组件与派生组件的下划线命名

- 变更：新建组件统一使用“类型_三位编号”（例如平面_001），编号兼容已有“平面12”和“平面_012”等名称及原计数器，删除后继续编号。复制副本、粘贴、Alt 拖动和复制楼层中的组件保留来源名称，使用“来源名_副本_001”；切割、交集和差集使用“来源名_切割_001”“来源名_交集_001”“来源名_差集_001”。同类派生操作继续编号，批量生成预留名称避免冲突；反复复制、切割不会重复堆叠同类后缀，来源名末尾已有下划线时正确衔接。
- 变更：组件列表及属性面板的改名共用规则，将英文/全角点号、中文句号和中点替换为下划线，合并连续下划线；同图稿重名自动顺延，多选改名逐件分配唯一名称，空名称拒绝提交。旧工程导入与暂存恢复整理名称，优先保留已符合规则的名称，不改变组件 ID、几何、文字内容、分组和宿主归属；保留既有单次操作撤销、输入法保护和取消行为。同步内置/外部教程、重建离线网页，保留工作区同期其他改动。
- 影响文件：src/model.js、src/component-names.js、src/app.js、src/advanced-interactions.js、src/property-inspector.js、src/cutting-geometry.js、src/set-geometry.js、tools/build.mjs、package.json、src/help/content.json；tests/verify-component-names.cjs、tests/browser-component-names.cjs、tests/verify-property-inspector.cjs、tests/browser-property-inspector.cjs；docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md。专项证据与分段回归日志在 qa/component-names/，属性浏览器证据在 qa/property-inspector/。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。node tests/verify-component-names.cjs 最终构建上通过，覆盖默认/旧编号、复制/粘贴/楼层复制、宿主空洞与分组、批量避重、连续切割/数学操作、集合实体复制、含正则字符和尾下划线的来源名、旧工程只改名称、JSON 幂等、单选/多选/输入法改名、空名和撤销重做。专项测试首轮因测试变量重复声明而未执行，修正测试后通过。
- 验证：npm test 首轮前 17 组通过，在网格回归因工作区同期工具提示改动的中间构建仍引用 toolTeaching 而中断；确认当前源码引用一致后重建，继续运行余下 12 组。属性回归原先允许批量同名与空名称，按本次新规则更新断言后通过；最终分段覆盖启动时全部 29 组，不将首轮 npm test 记为一次整套成功。末尾下划线衔接补齐后重建，命名、属性、组件列表、切割和数学操作五组再次通过；最终教程文字同步后再次构建，命名专项再次通过。初次临时 Node.js 顺序驱动未成功启动检查，改用 PowerShell 逐项执行并保存日志。
- 验证：node tests/browser-component-names.cjs 在独立真实无头 Chrome 中通过，覆盖实际属性/列表输入、点号规范化、重名编号、空名拒绝、Esc 取消、键盘复制粘贴与复制副本、单次撤销重做、暂存重载及 390px 改名；无页面异常或在线请求。Chrome 初次沙箱启动 EPERM，获准使用独立临时配置启动后通过，补齐尾下划线边界后的构建再次通过。node tests/browser-property-inspector.cjs 通过真实 Ctrl 多选、连续输入唯一名称、焦点、属性编辑/历史及 12 组尺寸与主题布局；已查看命名专项桌面与窄屏截图。
- 验证：本次相关应用/构建/测试 JS 的 node --check、相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示；临时 Node.js 检查教程同步、帮助媒体存在、正式种子为空、构建插入点展开、命名模块顺序与专项回归唯一接入通过。
- 未运行：此次真实浏览器导出下载、Windows 重新封装/桌面 EXE 冒烟和手机真机；本次交付源码、测试、教程及离线网页。三维网格文件由自动导出回归生成并用独立读取器验证，未将其记作浏览器实际下载验收。

## 2026-11-03 · 属性快捷复制粘贴与整行悬停反馈

- 变更：组件属性的“变换”和“外观与参数”支持 Shift＋右键单击复制、Shift＋左键单击粘贴，属性名称、数值框、X/Y/Z 色块、颜色、文字及下拉选项均可操作。点击位置、旋转、大小的行标题可复制或粘贴整组三轴；整组旋转一次设置欧拉角，避免中间奇异姿态丢失轴值。属性使用本页内独立剪贴板，保留模型精度，可跨组件和图稿使用，不覆盖组件复制内容；多选统一赋值，每次有效粘贴沿用原子校验、撤销与重做。多个值不能复制，类型、选项、范围、锁定及几何校验失败时提示并保留原值。
- 变更：Shift 单击松开后提交复制或粘贴，横向拖动仍为原有精细调值；移动超过阈值、移出后松开、Esc、指针取消、丢失捕获、失焦、窗口变化和控件失效不会误粘贴。普通输入、颜色和下拉控件保持既有操作。
- 变更：鼠标悬停时整条属性行轻微变灰，复制或粘贴成功后整行短暂闪亮并在约 360ms 内淡出，失败不触发成功闪亮；减少动态效果时使用约 160ms 的静态提示。按用户截图扩大高亮至分组完整宽度，统一名称和三轴控件两侧内边距，并增加上下留白；最终保留原属性栏宽度。同步内置与外部教程，重建离线网页，保留工作区同期其他改动。
- 影响文件：src/property-inspector.js、src/editor.css、src/help/content.json、package.json、tests/verify-property-clipboard.cjs、tests/browser-property-clipboard.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；浏览器证据在 qa/property-clipboard/，原数值拖动证据在 qa/property-scrub/。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。node tests/verify-property-inspector.cjs 和新增 node tests/verify-property-clipboard.cjs 通过，覆盖精度、单轴及三轴、五类控件、flight 参数、宿主空洞、三视图、多选、历史、失败回滚、类型及范围、锁定、精细拖动、取消与跨图稿独立剪贴板。
- 验证：npm test 首轮前 12 组通过，在 verify-world-move.cjs 的既有路线工具提示文案断言处中断（实测“直接拖动路线节点调整”，预期“路线形状由路线节点决定”）；重新构建后单独重跑 node tests/verify-world-move.cjs 通过，按当前 package.json 顺序运行其后 16 组全部通过，本次合计分段覆盖 29 组，不将首轮 npm test 记录为整套成功。后 16 组的退出码见 qa/property-clipboard/remaining-regressions.json；最终样式构建后再次运行属性剪贴板专项通过。
- 验证：node tests/browser-property-clipboard.cjs 在独立临时配置的真实无头 Chrome 中最终通过，覆盖九轴与三视图、三组三轴、原生颜色及下拉控件、多行文字、flight、一次撤销重做、批量及拒绝操作、Shift 起手精细拖动、输入与取消、重复闪亮、失败不闪亮、减少动态效果，以及 390/440/768/1600px × 深浅主题共 8 组布局；确认高亮铺满分组宽度且控件两侧至少 8px 留白，悬停无布局跳动，无页面异常或在线请求。node tests/browser-property-scrub.cjs 通过原有九轴数值拖动、网格、精细调整、宿主、批量、七类取消及窄屏回归。已查看最终浅色与深色局部悬停图、深色闪亮图及窄屏图。
- 验证记录：Chrome 首次在沙箱中启动 EPERM，获准使用独立临时配置后完成。初轮专项驱动分别误设既有几何错误提示文本、JSON 载入后的活动图稿预期、Chrome 取消原生菜单时仍必须产生 contextmenu 事件，以及将横向 Shift 拖动当作“移出取消”；修正驱动预期和夹具后最终通过，未绕过实际复制粘贴、模型、历史及动效断言。
- 验证：相关 JS 的 node --check、相关源码与教程的 git diff --check 通过，仅有既有 LF/CRLF 提示。临时 Node.js 检查内置与外部教程文本同步、构建插入点展开、正式种子为空及分段回归退出码通过。
- 未运行：本次真实浏览器 PNG/SVG 下载、Windows 重新封装与桌面 EXE 冒烟、手机真机；本次交付源码、专项回归、同步教程和离线网页。


## 2026-11-03 · 统一网页鼠标悬浮提示文案

- 变更：重写网页已有的鼠标悬浮提示，统一为简短的功能说明、参数含义或当前状态，不含点击、拖动、快捷键等操作指引，固定文案不使用分号。覆盖绘图工具及分组、禁用原因、撤销重做、保存工程、深浅主题、图稿与楼层、组件列表、背景、吸附、相机与缩放、文字字号、属性字段、事件列表，以及 SVG 世界移动、旋转和尺寸手柄；组件名称和文件名仍保留实际内容。禁用工具原因与状态反馈复用同一来源，相应反馈同步改为状态陈述。保留工作区原有修改，重新生成离线网页。
- 影响文件：src/app.js、src/editor.html、src/usage-help.js、src/keyboard.js、src/property-inspector.js、src/floor-list.js、src/event-editing.js、src/camera-navigation.js、src/project-saving.js、src/ui-shell.js、src/world-move.js、src/world-transform.js；tests/verify-v10.cjs、tests/verify-world-move.cjs、tests/browser-world-move.js；dist/index.html、dist/build-report.json、logs/CHANGELOG.md。
- 验证：npm run build 成功。npm test 首轮在 verify-v10.cjs 对旧状态文案“请先选择”的断言处失败，同步为新的明确状态描述后，完整重跑当前全部 29 组回归通过；原有世界移动和浏览器操作片段中的悬浮文案断言一并同步。
- 验证：临时 Node.js/jsdom 检查 118 个界面状态、141 条不同的 HTML/SVG 提示，覆盖空工程、空间三视图、各类组件与锁定状态、工具激活、楼层及组件可见性、深浅主题、曲线事件，以及浏览器下载、保存位置重置、文件选择器保存与桌面保存分支，均不含操作指引、分号、空值或 undefined，无 jsdom 异常；另检查三视图下交集与差集启用时的说明通过。报告在 qa/hover-copy/audit.json 和 qa/hover-copy/multiple.json。
- 验证：相关 12 个 JS 文件的 node --check 及浏览器函数片段语法检查通过；当前离线网页包含新文案、构建报告字节数匹配、脚本插入点展开、正式种子保持空工程检查通过。相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：真实浏览器鼠标悬浮观察、真实 PNG/SVG 下载、Windows 重新封装及桌面 EXE 冒烟；本次只调整提示文案，使用实际构建网页的 DOM 状态检查与现有自动回归验证，不改变鼠标手势或编辑逻辑。

## 2026-11-03 · 移除画布点击后的焦点描边

- 变更：移除 SVG 编辑画布的 `:focus-visible` 描边，修复新建图稿后首次点击画布出现一圈深色边线的问题；平面、立面、立体与曲线图均不再显示该描边。保留画布焦点、Tab 导航和工具快捷键，其他按钮与输入控件仍保留键盘焦点提示。
- 影响文件：src/editor.css、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次浏览器截图与报告位于 qa/canvas-focus/。保留工作区已有修改。
- 验证：npm run build 成功；node tests/verify-camera-navigation.cjs 通过。临时 Playwright 脚本通过独立无头 Chrome 的 20 项画布焦点/描边检查，覆盖深浅主题、空间三视图和曲线图的真实点击与 Tab 返回、P 快捷键、文本输入框返回画布、工程与撤销历史不变、工具栏键盘焦点提示保留，无页面异常；已查看修复前后截图。
- 验证说明：沙箱内 Chrome 启动 EPERM，自动审批允许独立临时配置启动后完成检查；早期辅助探查使用不存在的 #grid-size 选择器而超时，最终改用实际 #doc-name 输入框并全部通过。
- 未运行：整套 npm test、导出下载、Windows 重新封装与桌面 EXE 冒烟；本次仅移除网页画布焦点样式，已构建并验证对应浏览器行为。

## 2026-11-03 · 组件操作按钮改为单行四个小按钮

- 变更：右侧组件属性底部的“上移”“下移”“锁定”“删除”固定排成一行四个等宽小按钮，统一高度、间距及水平/垂直居中，移除临时双行布局和图标。锁定后以短标签“解锁”显示，保留完整无障碍名称；删除沿用危险文字颜色。保留既有操作、锁定与立体图禁用规则，其他按钮区域不受该专用布局影响。
- 变更：同步内置和外部教程中的按钮名称及单行布局，重新生成离线网页，保留工作区其他改动。
- 影响文件：src/app.js、src/property-inspector.js、src/editor.css、src/help/content.json、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本次浏览器截图和报告在 qa/inspector-actions/。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功；node tests/verify-property-inspector.cjs 通过。
- 验证：临时 Playwright 驱动通过独立临时配置的真实无头 Chrome 检查 1600/1280/1024/991/768/440/390/360px × 深浅主题共 16 组布局，确认四个按钮同一行、等宽等高、文字水平中心误差不超过 0.6px、垂直居中、按钮高度小于 40px、无溢出；实际点击验证上移/下移及撤销、锁定/解锁、删除及撤销，以及三个视图的既有可用性，无页面异常或在线请求。已查看桌面深浅主题及 390px 浅色局部截图。
- 验证：相关应用 JS 的 node --check、相关文件 git diff --check、内置与外部教程同步及正式空种子检查通过。
- 未运行：整套 npm test、浏览器实际导出下载、Windows 重新封装和桌面 EXE 冒烟、手机真机；本次为局部按钮排版与短标签调整，已完成对应属性回归及真实按钮操作检查。

## 2026-11-03 · README 配图更新为当前界面

- 变更：将 README 引用的空间图立体视图、节奏曲线总览两张旧版蓝白界面截图替换为当前 v1.2 黑黄界面的真实 Chrome 截图，保留原图片路径及现有示例工程。立体图通过正常中键平移调整取景，使平台、楼梯、路线和独立椭圆完整位于相机控制栏上方；两图保持 1600×1000。保留 README 和工作区其他已有修改。
- 影响文件：docs/空间图_立体.png、docs/曲线图_总览.png、logs/CHANGELOG.md；本次临时截屏驱动及检查报告在 qa/readme-ui/。
- 验证：node qa/readme-ui/capture.cjs 最终通过，使用独立临时配置的真实无头 Chrome 载入当前 dist/index.html 及 data/qa-project.json，确认 WebGL 透视已绘制、当前建筑菜单、空间/曲线图切换、页面无横向溢出、README 两条图片引用均有效，无页面异常或在线请求。已查看两张新版完整截图，并在取景调整后复看立体图；临时 Node.js 检查两张 PNG 均为 1600×1000、文件有效通过。
- 未运行：本次应用构建、整套 npm test、教程重建、Windows 封装及桌面冒烟；仅替换 README 引用的静态图片，未修改应用实现、帮助媒体或文档引用路径，使用当前已有最新离线网页截屏。

## 2026-11-03 · 修复首页无响应及删除全部图稿后残留画布

- 变更：SVG 画布改用实际的 hidden 属性控制显隐，并在页面模板中默认隐藏；修复空工程启动时透明画布挡住“空间图／曲线图”卡片，以及删除最后一张图稿后旧画面仍覆盖首页、看似卡死的问题。恢复首页后可直接点击卡片新建图稿，删除仍保留一次撤销／重做语义。
- 变更：进入空工程状态时清除场景、编辑手柄、绘制／拖动状态和文字对比图像缓存，隐藏 GPU 画面与绘制提示；取消待启动的渲染定时器，并使已经开始的异步渲染结果失效，避免删除后旧画面重新出现。新增空工程专项回归并接入 npm test；重建项目快捷方式所指向的 dist/index.html，正式种子仍为空工程。
- 影响文件：src/app.js、src/editor.html、package.json、tests/verify-empty-project.cjs、tests/browser-empty-project.cjs、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；浏览器报告、截图和完整自动回归输出在 qa/empty-project/。
- 验证：npm run build 成功；node tests/verify-empty-project.cjs 通过，覆盖 SVG 属性与实际显示、两张首页卡片、空间／曲线与混合工程删空、一次撤销重做、JSON 和空工程暂存、旧场景／手柄／提示清理、未启动与进行中的异步渲染取消。npm test 最终一次完整运行的 30 组全部通过，输出在 qa/empty-project/regressions.log。
- 验证：node tests/browser-empty-project.cjs 修复前在真实 Chrome 中复现启动及删空后 canvasDisplay 为 block、两张卡片均无法命中，随后断言失败；最终在独立临时配置的真实无头 Chrome 中通过首页卡片与删除按钮实际点击、平面／立面／WebGL 立体／曲线图、撤销重做、删空混合工程与暂存重载、重新创建，以及 1440px／390px 与深浅主题共 16 组组合，无页面异常或在线请求。已查看修复后桌面浅色与窄屏深色首页截图；截图关闭入场动画以检查最终画面。首次沙箱启动 Chrome 遇到 EPERM，获准独立启动后继续；专项驱动初轮误假设曲线图自带组件，修正夹具后通过。
- 验证：src/app.js 及两份新增测试的 node --check、git diff --check 通过，仅有既有 LF／CRLF 提示；临时 Node.js 检查正式种子为空与离线构建插入点已展开通过。确认根目录 LevelDesignToolkits.lnk 的目标为本次更新的 dist/index.html。
- 未运行：本次真实浏览器导出下载、教程重建、Windows 重新封装及桌面 EXE 冒烟、手机真机；此次修复空工程界面生命周期，未修改教程内容或桌面实现，窄屏使用真实 Chrome 视口验证。

## 2026-11-04 · 放置组件后自动切换到组件属性

- 变更：从“图稿设置”开始创建组件时，拖拽平面／圆形／楼梯／爬梯／旋转楼梯／空洞、沿边放置墙壁、完成多边形／路线及点击放置标记，成功创建并选中后自动切换到“组件属性”，显示新组件字段。文字沿用已有的选中与编辑切换。面板切换只发生在创建成功后，预览、取消、过小或无效创建保留当前图稿设置；手动切回图稿设置后可正常编辑，连续创建和单次撤销重做保留。窄屏仍保持画布入口以便连续放置，打开“属性与设置”时显示新组件属性。
- 影响文件：src/app.js、src/interactions.js、src/wall-placement.js、tests/browser-creation-inspector.cjs、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；专项截图与报告位于 qa/creation-inspector/。保留工作区同期其他修改。
- 验证：npm run build 成功；npm test 一次顺序执行的 30 组全部通过。运行期间工作区因同期立体变换和数值输入修改再次构建，因此整套结果来自执行各组时的构建，而非固定的同一份构建快照；本次面板专项随后在更新后的离线网页上完整复跑通过。
- 验证：node tests/browser-creation-inspector.cjs 修复前在真实 Chrome 中复现“已创建并选中，但面板仍为 document”的断言失败；修复后最终 25 个场景通过，覆盖平面／立面／曲线、各条创建路径、预览与取消、无效轮廓、手动编辑图稿设置、单次撤销重做、390px 窄屏及连续创建，无页面异常或在线请求。已查看桌面与窄屏组件属性截图。沙箱内首次启动 Chrome 遇到 EPERM，获准独立临时配置启动后继续；专项驱动中旧空洞工具无可见按钮及立面投影坐标的夹具问题已修正，未修改产品工具入口或投影。
- 验证：三份应用 JS 及新增浏览器专项的 node --check 通过；相关文件 git diff --check 通过，仅有既有 LF／CRLF 提示。临时 Node.js 检查当前构建报告字节数、脚本插入点展开、正式空种子与浏览器报告通过。
- 未运行：本次真实浏览器导出下载、教程重建和手机真机；修复恢复现有教程中“选中组件后自动切到组件属性”的行为，未调整教程、导出或桌面实现。

## 2026-11-04 · 移除桌面端并保留纯网页交付

- 变更：删除 Electron 主进程、preload、桌面图标与包配置，移除桌面启动、Windows 目录版和便携版 npm 命令，卸载 @electron/packager、electron、electron-builder 及其不再需要的间接依赖；锁文件从 355 个包条目缩减为 49 个，保留 three、terser、jsdom、playwright-core 四项直接依赖。删除桌面冒烟测试、桌面打包脚本和本次确认的 qa/project-saving 桌面测试产物。
- 变更：网页保存逻辑移除 studioDesktop IPC 分支和桌面暂存键注入入口，继续使用原有网页路径暂存键、浏览器文件保存接口、IndexedDB 文件句柄恢复及下载回退。保留项目根目录指向 dist/index.html 的网页快捷方式。发布脚本改为整理离线 HTML、网页 ZIP、源码 ZIP、教程、示例和 SHA256 校验值；修正源码归档日志路径，补入 hooks 回归所需脚本，移除已删除的桌面输入及不存在的 .gitattributes 要求。同步 README、内外教程、发布指南、协作规则、项目上下文、项目技能和 hooks 监控范围；历史日志与历史验收记录保留。
- 影响文件：desktop/（删除）、tools/package-desktop.mjs（删除）、tools/package-portable.mjs（删除）、tests/desktop-smoke.cjs（删除）、package.json、package-lock.json、src/app.js、src/project-saving.js、src/help/content.json、tests/browser-project-saving.cjs、tests/browser-ark-ui.cjs、tests/browser-endfield-workbench.cjs、tools/package-release.py、tools/release_files.py、tools/prepare-github.py、README.md、docs/、.gitignore、AGENTS.md、.codex/、dist/index.html。保留工作区其他并行任务的创建、属性与变换改动，本条不将其计为本次清理的实现。
- 验证：npm uninstall --save-dev @electron/packager electron electron-builder --ignore-scripts --offline --no-audit --no-fund 成功，移除 306 个包；npm ls --depth=0 --ignore-scripts 正常。npm run build 成功，npm test 的 30 组应用回归全部通过。node tests/browser-project-saving.cjs 与 node tests/browser-project-saving-restart.cjs 在真实 Chrome 中通过，覆盖快捷保存、输入提交、取消/失败/并发、JSON 下载、真实进程重启、IndexedDB 和 OPFS 文件写入、权限及不同网页路径隔离。node --test tests/changelog-hooks.test.cjs 的 15 项通过；首次沙箱执行遇到 spawn EPERM，获准在沙箱外重跑通过。使用实际可用的 Python 3 执行 tools/build-manual.py、tools/package-release.py、tools/prepare-github.py 均成功；网页和源码 ZIP 内容、归档完整性、MIT 元数据及 6 个附件 SHA256 校验通过。level-studio-package、level-studio-verify 的 quick_validate.py 和更新的技能 YAML 元数据校验通过；校验所需 PyYAML 临时安装于 .build/skill-validation，未加入项目或全局依赖。静态检查确认当前源码、脚本、锁文件与协作配置不再引用桌面运行或打包入口。
- 未运行：远端上传、GitHub Pages 部署及手机真机检查；本次仅修改本地源码与交付流程，未请求外部发布。

## 2026-11-04 · 原创代码改用 MIT 并移除独立 third_party 目录

- 变更：按作者要求将根目录 LICENSE 替换为标准 MIT，保留 Copyright (c) 2026 Haoming7，并同步 package.json、package-lock.json、README、第三方声明、发布指南、上传提示和协作上下文中的许可表述。移除旧的修改和再分发须书面许可条款。
- 变更：删除仅供已移除桌面封装使用的 NSIS、StdUtils、LGPL 文件，以及重复的 Three.js 许可副本，完整移除 third_party/。保留 THIRD_PARTY_NOTICES.md 与 src/fonts/ 下两份 OFL；Three.js 原始 MIT 从已安装依赖读取并随网页嵌入。离线应用和独立教程 HTML 均嵌入项目完整 MIT，应用另保留 Three.js MIT、Saira OFL、Noto Sans SC OFL 全文；第三方组件和字体继续适用其原始许可证。
- 影响文件：LICENSE、THIRD_PARTY_NOTICES.md、third_party/（删除）、package.json、package-lock.json、src/editor.html、tools/build.mjs、tools/build-manual.py、tools/package-release.py、tools/release_files.py、tools/prepare-github.py、README.md、docs/GitHub发布指南.md、.codex/rules/release.md、.codex/project-context.md、dist/index.html、docs/使用说明.html。
- 验证：最终 npm run build 成功，Node.js 检查项目 MIT、Three.js MIT 和两份字体 OFL 的完整文本均嵌入 HTML、所有构建占位符已展开、正式种子为空、无桌面桥接标记；最终重建前后四个 script 块的合并 SHA256 相同，许可注释未改变运行脚本。使用实际 Python 3 重建教程，检查独立教程 HTML 包含完整 MIT 且移除桌面保存说明通过。项目与锁文件的 MIT 标识和直接依赖一致性、desktop/ 与 third_party/ 不存在、依赖树中无桌面打包组件的断言通过；本次完整回归、浏览器与附件校验见上一条。
- 未运行：外部发布和历史已发版本的重打包；本次许可与目录清理作用于当前工作区及本地重新生成的网页附件，历史记录未改写。

## 2026-11-04 · 立体图三个变换工具共用角点

- 变更：将立体视图 W 移动、E 旋转、R 大小主手柄的共用点从组件中心改为本地包围框最小 X/Y/Z 角点；切换工具、转动视角和旋转组件后沿用同一角点。旋转以该角点为轴心，本地尺寸轴以该角点为固定基点向另一侧伸缩。多选移动与旋转使用整体世界包围框最小 X/Y/Z 角点。直接拖动包围框其他角点仍固定对角点，点击角点不改主手柄基点。同步状态提示及内置/外部教程，重建离线网页；保留工作区其他同期修改。
- 影响文件：src/world-move.js、src/world-transform.js、src/app.js、src/help/content.json、tests/fixtures/world-move-points.cjs、tests/verify-solid-transform.cjs、tests/verify-grid-snapping.cjs、tests/browser-solid-transform.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；本地浏览器证据在 qa/solid-transform/、qa/perspective/。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。node tests/verify-solid-transform.cjs 通过六类实体的三轴角点旋转与尺寸、倾斜/非对称组件及非零楼层、三种观察方位、工具切换、固定基点和对角点、宿主空洞/编组、撤销重做/取消及 JSON/导出排除检查。npm test 本次一次完整运行的全部 30 组通过，包括移动、网格、变换吸附、属性、摄像机、组件/楼层列表、切割、集合和导出。
- 验证：node tests/browser-solid-transform.cjs 使用独立临时配置的真实 Chrome 通过 W/E/R 角点一致性、旋转角点固定、实际尺寸轴与角点命中/拖动、撤销重做和 Esc、输入/锁定、宿主、JSON 与三视图同步；已查看 W/E/R 三张角点截图。node tests/browser-perspective.cjs 通过真实透视移动/旋转/尺寸、近裁剪、400 实体缓存导航和 PNG/SVG 实际下载，无页面异常或在线请求；此脚本首次沙箱内启动 Chrome 遇到 EPERM，获准独立启动后通过。
- 验证：本次七份源码/测试的 node --check 通过；临时 Node.js 检查立体变换教程在内置/Markdown/HTML 三处同步、正式种子为空与构建插入点展开通过；相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：手机真机和大型复杂场景长时压力测试；本次使用真实 Chrome 及现有 400 实体导航回归验证。

## 2026-11-04 · 数值框首次单击全选与直接拖动分流

- 变更：数值输入框首次单击松开后全选数字，直接输入替换全部内容；保持焦点再次单击可定位到具体数字，定位后可拖选部分文本。离开后重新点击、或用 Tab 进入数值框时重新全选；组件三轴、外观参数、楼梯 flight、图稿设置与曲线数值共用交互。
- 变更：保留无需先点击的三轴横向拖动调值，首次按下后直接拖动仍右增左减，只有单击松开才进入输入状态。进入输入状态后普通拖动交给原生文本选择；X/Y/Z 色块始终可拖动，Shift 拖动继续精细调值，保留多选差值、一次撤销、取消和属性快捷复制粘贴。仅聚焦、点击与文本选区不改变模型和历史。同步内置与外部教程，更新离线网页；保留工作区同期其他修改。
- 影响文件：src/property-inspector.js、src/help/content.json、tests/browser-number-entry.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、dist/build-report.json、logs/CHANGELOG.md；专项浏览器截图、报告、产物检查与整套回归输出在 qa/number-entry/。
- 验证：npm run build 成功；使用 bundled Python 执行 tools/build-manual.py 成功。node tests/verify-property-inspector.cjs、node tests/verify-property-clipboard.cjs 通过。node tests/browser-number-entry.cjs 在独立真实无头 Chrome 中通过 48 项检查，覆盖三视图、首次全选和第二次指定位置插入、直接键入替换、负数/小数、数字框之间切换焦点、原生部分文本选择、未聚焦时直接拖动、聚焦时拖色块、撤销重做、Tab、轻微手抖、不同参数/flight、多个值批量输入、图稿/曲线与 390px 深浅主题；无页面异常或在线请求，已查看桌面与窄屏全选截图。
- 验证：node tests/browser-property-scrub.cjs、node tests/browser-property-clipboard.cjs 在独立真实无头 Chrome 中通过，覆盖原有九轴拖动、Shift 精细调整、网格独立、多选差值、宿主空洞、取消、锁定、属性复制粘贴和窄屏/主题布局。node qa/number-entry/check-artifacts.cjs 检查内置帮助与两份外部教程文字一致、全部帮助媒体存在、正式种子为空及构建插入点展开通过；相关 JS 的 node --check 和相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 验证记录：专项测试在修改前真实复现首次点击没有全选并按预期失败。Chrome 初次沙箱启动 EPERM，自动审批允许独立临时配置启动后继续。新增测试初轮将原生 number 全选后的直接拖动假设为部分选区、遗漏撤销重做后需重新选择组件，并误设 Tab 会越过折叠分组标题；根据原生行为与项目既有规则修正测试步骤后最终通过，未放宽数值、选区、历史或拖动断言。
- 未运行：本次真实浏览器导出下载、发布归档、远端上传和手机真机；此次调整数值输入与拖动分流，未更改导出和发布逻辑，窄屏使用真实 Chrome 视口验证。
- 验证补充：本次最终 npm test 完整执行 30 组应用回归全部通过（退出码 0），输出保存在 qa/number-entry/regressions.log。

## 2026-11-04 · 两个示例工程统一改名

- 变更：将“两层小楼示例”改名为“空间图示例”，将“空间与曲线示例”改名为“曲线图示例”；源码中的两个 JSON 文件、空间主图稿和曲线图稿名称、README 下载链接、QA 生成路径、发布脚本、测试夹具引用与项目上下文同步更新。保留全部图稿、组件、标识和原有打开位置，曲线工程仍保留原有辅助空间图稿。
- 变更：同步 release/ 中两个独立 JSON、网页 ZIP 与源码 ZIP 的示例名称及相关引用，重新生成六个附件的 SHA256 校验值。对已有压缩包作局部更新，其余条目内容保持原样；未执行完整重新打包。
- 影响文件：data/空间图示例.json、data/曲线图示例.json（原文件改名）、README.md、tools/make-qa.mjs、tools/package-release.py、tests/verify-mesh-export.cjs、tests/browser-toolbar.cjs、tests/browser-endfield-workbench.cjs、tests/browser-mesh-export.cjs、tests/browser-ui-shell.cjs、.codex/project-context.md、release/、logs/CHANGELOG.md；临时附件同步脚本在 .build/rename-examples/sync.py。
- 验证：node tests/verify-mesh-export.cjs 通过，包括改名后的空间工程经独立 Three.js FBX/OBJ 读取器校验。临时 Node.js 检查两个 JSON 经现有模型校验后图稿与组件数量不变，与原发布副本比较仅目标图稿名称变化，README 链接和正式空种子正确；首次使用 Node.js 子进程读取 Git 基线遇到环境 spawnSync EPERM，改用改名前的发布 JSON 直接比较后通过。修改的六份 JS/MJS 的 node --check 通过，相关文件 git diff --check 通过，仅有既有 LF/CRLF 提示。
- 验证：使用 bundled Python 3 执行 .build/rename-examples/sync.py，通过两份 ZIP 完整性、条目无重复、旧示例路径移除、新示例与源码 JSON 字节一致、其余条目内容不变、六个 SHA256 校验及发布脚本语法检查。rg 检查当前 README、数据、工具、测试及项目上下文无旧示例路径或旧示例名称引用。
- 未运行：应用构建、整套 npm test、真实浏览器、QA 工程重新生成与教程重建；本次只调整示例名称、路径及发布附件，不改应用实现，避免重生成示例时重置对象标识。完整 tools/package-release.py 未运行，当前工作区缺少既有归档必需的 THIRD_PARTY_NOTICES.md、docs/GitHub发布指南.md、docs/空间图_平面.png 和 docs/曲线图_事件.png，因此仅同步已有附件中的本次变更；未执行上传或部署。

## 2026-11-04 · 补齐本机快捷方式忽略规则

- 变更：忽略根目录 LevelDesignToolkits.lnk，并取消其 Git 跟踪，保留本地快捷方式。沿用现有依赖、构建中间文件、发布附件、QA 报告及缓存忽略规则；正式离线单页与源码资料继续保留。
- 影响文件：.gitignore、LevelDesignToolkits.lnk（仅取消跟踪）、logs/CHANGELOG.md。
- 验证：git check-ignore -v 确认快捷方式、node_modules/、.build/、release/、qa/、dist/build-report.json 和 Python 缓存命中规则；git ls-files -ci --exclude-standard 无输出，确认没有已跟踪文件被忽略规则遗漏处理；Test-Path 确认快捷方式仍存在。Git 索引首次写入因沙箱权限被拒，经审批执行 git rm --cached 成功。
- 未运行：应用构建和应用回归测试；本次仅修改 Git 忽略及跟踪配置，不涉及应用行为。

## 2026-11-04 · 楼层多选同步画布显示

- 变更：修复 Ctrl / Command、Shift 及组合键多选楼层只更新列表高亮的问题。平面图按所选楼层同时显示实体、文字、路线、标记、宿主空洞和楼梯方向箭头，所选层保持正常不透明度；隐藏层仍不显示，未选层仅在开启其他楼层参考时淡色显示，取消全部选择后不显示正常楼层几何。多选范围属于视图状态，不写入工程 JSON 或新增编辑历史，保留当前创建楼层和既有组件选择。
- 变更：平面图组件列表、画布点选、框选、全选、切割及移动吸附使用同一楼层范围；点选非当前层组件或点击空白取消组件选择时保留多层显示。楼层按钮的无障碍选中状态与实际多选一致。普通点击或数字键恢复单层；从立面/立体选中其他层组件、或修改所属楼层时，回到平面图仍显示目标层。内置帮助、外部教程与离线网页同步更新。
- 影响文件：src/floor-list.js、src/app.js、src/component-list.js、src/render.js、src/render-features.js、src/view-features.js、src/advanced-render.js、src/move-snapping.js、src/cutting.js、src/property-inspector.js、src/ui-shell.js、src/help/content.json、tests/verify-floor-list.cjs、tests/browser-floor-list.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、logs/CHANGELOG.md。
- 验证：npm run build 通过；使用 bundled Python 3 执行 python -X utf8 tools/build-manual.py，通过生成 8 节教程及 7 段离线媒体。最终 npm test 完整执行 30 组回归全部通过；node tests/verify-floor-list.cjs 专项通过新增的多层几何、全类型轮廓/标注/空洞点选、隐藏/参考/空范围、列表/无障碍、吸附、JSON/历史隔离以及视图/图稿/楼层归属切换检查。初轮整套检查发现吸附独立测试缺少渲染器变量 R，已移除该新增依赖后重新完整运行通过。
- 验证：node tests/browser-floor-list.cjs 在真实 Chrome 中通过 Ctrl/Shift 多选同步显示、正常不透明度、非当前层组件点选、空白点击保留范围、隐藏层过滤与数字键恢复单层；同时通过楼层拖动排序/撤销取消、JSON/暂存及 1440/390 像素深浅主题检查，无页面异常或网络请求。实际下载并核查多层 SVG 与 1200×800 PNG，SVG 包含两层组件且排除其他层与编辑手柄，已查看画布截图及 PNG；证据在 qa/floor-list/。沙箱启动 Chrome 首次遇到 EPERM，获准独立启动后通过。
- 验证：两个新增/扩展测试的 node --check 通过；临时 Node.js 检查内置/Markdown/HTML 教程同步、离线媒体存在、构建插入点展开与正式空种子通过。
- 未运行：手机真机、发布归档及远端上传/部署；本次交付本地修复后的离线网页，窄屏使用真实 Chrome 视口验证。

## 2026-11-04 · 双侧侧栏浮动滚动条与宽度稳定

- 变更：修复切换不同组件数量楼层、或改变右侧属性内容时，传统滚动条出现/消失挤窄菜单内容的问题。左右侧栏保持原有原生滚动容器，滚动指示与拖动控件覆盖在边缘留白内，不占布局宽度；支持鼠标滚轮、滑块拖动、点击轨道及方向键/PageUp/PageDown/Home/End，滚动条键盘操作不修改已选组件。缺少布局观察 API 的旧环境保留原生滚动条。
- 变更：按现有 Endfield 空间工作台风格将滑块收为低对比中性灰细圆角，悬停、滚动、拖动或键盘聚焦时显示，闲置淡出；移除整条黄色焦点框，键盘焦点仅标记滑块。滚动区域从两侧标题分隔线下方开始，滑块周围以面板底色隔开线条，避免与标题线、面板边界交叉；窄屏切换工具/属性/画布时只显示当前面板的滚动条。保留此前楼层多选修复与其他工作区修改。
- 影响文件：src/editor.css、src/ui-shell.js、tests/browser-sidebar-width.cjs、dist/index.html、logs/CHANGELOG.md。
- 验证：修改前新增真实 Chrome 专项关闭自动化隐藏滚动条参数，并模拟传统滚动条，复现 1440×1600 时组件增多导致左侧内容宽度从 210.203125 缩至 195.203125 像素，按预期失败。修复后 npm run build 通过；最终 node tests/browser-sidebar-width.cjs 通过 0/1/2/3/4/30 个组件、长名称、左右内容宽度稳定、1440/1024/390 像素宽度、1000/1600 两种高度及深浅主题检查，并通过双侧滚轮/键盘/真实滑块拖动、无整条焦点框、标题分隔线避让、闲置淡出、窄屏切换与工程数据不变检查。报告和截图在 qa/sidebar-width/。
- 验证：最终 node tests/browser-endfield-workbench.cjs 通过七种桌面/竖屏/横屏布局、深浅主题、创建/属性/撤销、窄屏选项与减少动态效果回归，无页面异常或网络请求。本次 node tests/browser-floor-list.cjs、node tests/verify-floor-list.cjs、node tests/verify-empty-project.cjs 均通过；src/ui-shell.js 与新增浏览器脚本的 node --check 通过，git diff --check 通过（仅有既有 LF/CRLF 提示）。
- 验证限制：node tests/browser-ui-shell.cjs 未完整通过，停止于其既有触屏按钮宽高必须至少 44 像素的断言。另以 Git HEAD 原版网页与本次网页在同一 Chrome 触屏视口测量，二者撤销/重做按钮均为 39.59375×39.59375，主题按钮宽度均为 39.59375，确认与本次滚动条修改无关；未调整这些既有按钮或放宽断言。对照证据在 qa/sidebar-width/touch-baseline.json。
- 视觉验收：已实际查看最终双侧深浅主题、右侧细滑块特写及闲置状态截图；视觉 verified，响应式 verified，桌面滚动/键盘交互 verified；手机真机触控手势 not tested。设计沿用空间画布与边缘工具轨家族，以清晰和稳定宽度为主要约束，不新增装饰线或其他游戏素材。
- 未运行：本次整套 npm test、手机真机、实际导出文件、发布归档或远端部署；本次仅修改侧栏 UI 与滚动显示，已运行针对性模型/楼层及真实浏览器工作台回归，未引用上一任务的整套检查作为本次结果。

## 2026-11-04 · 矩形属性尺寸改为单侧伸缩

- 变更：矩形在属性栏直接输入、横向拖动或粘贴 X/Y 长宽时，固定本地负向起始边，只改变正向一侧；旋转后沿组件自身方向伸缩，多选时分别固定每个矩形的起始边。高度（Z / 厚度）保持上表面固定，只改变下表面，直接输入与拖动一致。保持原点与朝向、精确小数、宿主空洞跟随及单次操作的撤销/重做、取消语义；圆形、椭圆、圆弧与非矩形轮廓保留原缩放行为。
- 变更：按用户要求移除属性栏中“矩形长宽固定本地 X/Y 负向边，向正向一侧伸缩。”提示行；使用说明保留实际操作说明，内置帮助、外部教程和离线单页同步。
- 影响文件：src/property-inspector.js、src/help/content.json、tests/verify-property-inspector.cjs、tests/verify-property-clipboard.cjs、tests/browser-property-scrub.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、logs/CHANGELOG.md。
- 验证：npm run build 通过；使用 bundled Python 3 执行 tools/build-manual.py 通过（8 节教程、7 段离线媒体）。node tests/verify-property-inspector.cjs 通过新增的三视图、旋转、多选、偏移轮廓、楼层高度、长宽高增减、固定侧世界坐标与历史检查，并检查圆弧/椭圆/非矩形保持原行为、空洞跟随及拖动取消；node tests/verify-property-clipboard.cjs 通过，包括三视图粘贴尺寸固定左侧边检查。本次 node tests/verify-orthographic-size.cjs、node tests/verify-grid-snapping.cjs 均通过。
- 验证：node tests/browser-property-scrub.cjs 在真实 Chrome 中通过三视图旋转矩形直接输入长宽、拖动缩小固定侧，以及直接输入高度保持上表面、只改变下表面的新增检查；既有九轴拖动、单次历史、多选、精细调整、七种取消、宿主空洞、锁定和 390 像素窄屏检查通过。node tests/browser-property-inspector.cjs 通过真实输入、多选尺寸、三视图及 12 种宽度/主题组合检查，无页面异常或网络请求；证据在 qa/property-scrub/、qa/property-inspector/。Chrome 首次沙箱启动遇到 EPERM，获准独立启动后完成检查；初轮新增检查中的无效圆弧夹具及撤销后未恢复选择的测试驱动已修正，最终相关回归通过。
- 验证：修改的属性源码及三个测试脚本 node --check 通过，git diff --check 通过（仅有既有 LF/CRLF 提示）；rg 确认属性源码及最终单页无已移除的提示行。
- 未运行：整套 npm test、手机真机、实际导出文件、发布归档或远端部署；本次改动限于属性尺寸锚点，运行对应属性、尺寸、网格及真实浏览器回归。

## 2026-11-04 · 当前楼层新增组件默认颜色设置

- 变更：在“图稿设置 → 当前楼层”的基准高度下新增“新增组件默认颜色”选择器，读取并修改当前楼层的独立默认色。该层后续创建的平面（矩形、圆形、多边形）、墙壁、楼梯、爬梯与旋转楼梯使用此填充色及对应深色边线；已有组件、其他楼层及文字/路线/标记配色保持原有行为。沿用既有颜色校验、单次操作撤销/重做、JSON 保存和自动暂存，无需变更工程格式。同步内置帮助、外部教程与离线网页。
- 影响文件：src/app.js、src/help/content.json、tests/browser-floor-colors.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、logs/CHANGELOG.md。
- 验证：npm run build 成功（离线单页 10,711,699 字节）；使用 bundled Python 3 执行 tools/build-manual.py 成功（8 节、7 段离线媒体）。node tests/verify-v9.cjs 通过，覆盖楼层默认配色、手动颜色、旧工程兼容、楼层复制/删除、撤销重做和 JSON。
- 验证：node tests/browser-floor-colors.cjs 在真实 Chrome 中通过，覆盖设置入口、两个楼层独立设色与切换回显、六种实际创建入口、三视图、保留已有组件、单次撤销/重做、单组件改色、创建取消及 JSON/自动暂存刷新恢复；1600px/390px 和深浅主题四组布局通过，无页面异常或在线请求。已查看桌面浅色、桌面深色及窄屏浅色截图，证据在 qa/floor-colors/。首次沙箱启动 Chrome 遇到 EPERM，获准独立临时配置启动后完成专项。
- 验证：node --check tests/browser-floor-colors.cjs 与 git diff --check 通过（仅有既有 LF/CRLF 提示）。未运行整套 npm test、手机真机、实际导出文件、发布归档或远端部署；本次仅新增既有楼层颜色数据的设置入口，运行对应配色及真实浏览器回归。


## 2026-11-04 · 旋转楼梯支持零踏步与等高圆环

- 变更：旋转楼梯的踏步数量允许 0–200 的整数；设为 0 时生成有厚度、无离散踏步的连续旋转坡面。顶端高度允许等于底端高度，属性输入和立面两端顶点拖动均可达到等高；等高时生成保留内外半径与厚度的圆环，不足一圈为圆环扇段，多圈合并为单圈实体，避免重复叠面。非等高的低踏步数量使用分段圆弧构造，避免一两级踏步的占地退化。
- 变更：连续坡面和圆环共享三视图、封闭三角网格及 PNG/SVG/OBJ/FBX 导出几何；轮廓绘制隐藏内部三角化线。零踏步的方向箭头及吸附不再除以零，等高圆环隐藏楼梯方向箭头，完整圆环按实际内外轮廓吸附。沿用手动数量切换、JSON 格式和单次操作的撤销/重做/取消；同步内置帮助、外部教程及离线网页。
- 影响文件：src/model.js、src/app.js、src/render.js、src/advanced-render.js、src/move-snapping.js、src/help/content.json、tests/verify-spiral-ring.cjs、tests/browser-spiral-ring.cjs、package.json、docs/使用说明.md、docs/使用说明.html、dist/index.html、logs/CHANGELOG.md。
- 验证：npm run build 通过，最终离线单页 10,712,896 字节；使用 bundled Python 3 执行 tools/build-manual.py 通过（8 节教程、7 段离线媒体）。npm test 整套回归通过；最终轮廓修正后再次运行 node tests/verify-spiral-ring.cjs 通过，覆盖 64 组数量/等高/圈数/顺逆时针组合、网格封闭与绕序、圆环体积、三视图、JSON、有限箭头与吸附、零内半径、属性输入、撤销/重做和无效高度回滚。
- 验证：node tests/browser-spiral-ring.cjs 在真实 Chrome 中通过，覆盖实际输入零踏步和等高、两端顶点拖至等高、取消及单次撤销/重做、三视图、JSON 往返、PNG/SVG/OBJ/FBX 实际下载；使用 Three.js 独立读取 OBJ/FBX 并以射线确认中孔、环面及外边界，无页面异常或在线请求。已查看最终平面/立面/立体截图和实际导出 PNG，证据在 qa/spiral-ring/。初次 Chrome 启动受沙箱 EPERM 限制，获准使用独立临时配置后完成验证；输入框原生撤销及立体 GPU 场景的测试驱动已修正，最终检查通过。
- 验证：修改的模型/渲染/吸附源码与新增两个测试脚本 node --check 通过；git diff --check 通过（仅既有 LF/CRLF 提示）。未运行手机真机、发布归档或远端部署；本次交付本地功能、教程与离线单页。


## 2026-11-04 · 回退旋转楼梯零踏步与等高圆环改动

- 变更：按用户要求回退上一项旋转楼梯功能。恢复踏步数量最少为 3、顶端高度必须高于底端高度，以及原有踏步几何、方向箭头、吸附和立面端点高度限制；移除该功能新增的两个专项测试及 npm 测试入口，撤回对应帮助说明并重新生成教程与离线网页。保留此前的楼层默认颜色、矩形属性尺寸及其他已有修改；历史日志保留，由本条注明已回退。
- 影响文件：src/model.js、src/app.js、src/render.js、src/advanced-render.js、src/move-snapping.js、src/help/content.json、package.json、tests/verify-spiral-ring.cjs（移除）、tests/browser-spiral-ring.cjs（移除）、docs/使用说明.md、docs/使用说明.html、dist/index.html、logs/CHANGELOG.md。
- 验证：npm run build 通过（离线单页恢复为 10,711,699 字节）；使用 bundled Python 3 执行 tools/build-manual.py 通过。node tests/verify-ladder-snapping.cjs、node tests/verify-v7.cjs 均通过；额外模型冒烟检查确认普通旋转楼梯通过校验、零踏步及等高均按原规则拒绝，专项测试和对应帮助已移除。git diff 核对模型、渲染、方向箭头、吸附及 package.json 已无本次功能差异；git diff --check 通过（仅 LF/CRLF 提示）。
- 未运行：本次整套 npm test、真实浏览器及实际导出文件检查；本次为准确撤回上一项改动，已核对原源码并运行旋转楼梯吸附、方向及校验针对性检查。未执行发布归档或远端部署。

## 2026-11-05 · 新增平面自由图形并简化多边形图标

- 变更：在“平面”菜单新增“自由图形”。选择后按住鼠标左键自由绘画，实时显示笔迹与闭合区域预览，松开时自动连接首尾生成可编辑平面，可连续绘制。按屏幕像素采样并精简密集轮廓，保留凹形及顺逆方向，网格吸附不改变自由笔迹；生成图形精确使用当前楼层高度与默认配色，沿用现有 JSON、三视图与平面编辑模型，不新增工程格式。单击、无面积、自交、重叠或回折笔迹不创建组件；Esc、右键、指针取消/丢失捕获、窗口失焦及工具/视图/楼层/图稿切换取消草稿，一笔只产生一次撤销记录。自由绘制提示栏省去“完成绘制”按钮。按用户补充要求去掉“多边形”工具图标上的圆点，仅保留多边形轮廓。
- 影响文件：src/freehand-tool.js、src/app.js、src/interactions.js、src/advanced-interactions.js、src/editor.html、src/ui-shell.js、src/usage-help.js、src/help/content.json、tools/build.mjs、package.json、tests/verify-freehand.cjs、tests/browser-freehand.cjs、tests/browser-tool-groups.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、logs/CHANGELOG.md。
- 验证：npm run build 通过，最终离线单页 10,716,227 字节；npm test 的 31 组应用回归全部通过，含新增自由图形回归。最终提示栏调整后单独运行 node tests/verify-freehand.cjs 通过，覆盖按住绘制/松开闭合、凹形/顺逆方向、连续绘制、密集轮廓简化、楼层颜色与小数高度、网格不干扰、撤销/重做、JSON/三视图、草稿不进入导出、无效轮廓、多指针与取消。Chrome 检查发现并修复密集轮廓中心求和导致的极小楼层高度偏差，最终楼层相对 Z 精确为 0。
- 验证：node tests/browser-freehand.cjs 在真实 Chrome 中通过菜单选取、鼠标拖画与预览、闭合生成、顶点工具、单次撤销/重做、Esc/右键取消、画布外松开、三视图和 720px 窄屏流程；node tests/browser-tool-groups.cjs 通过新增自由图形后的键盘循环、十条真实创建路径、触屏菜单、42 组屏宽/主题/菜单布局及减少动态效果检查，无页面异常或在线请求。已查看桌面图形与窄屏截图；证据在 qa/freehand/ 和 qa/tool-groups/。初轮浏览器驱动对撤销后的选择与自交夹具假设已修正，最终检查通过。
- 验证：npm run manual 因系统 Python 为 Microsoft Store 占位入口未能执行；改用本机 bundled Python 3 运行 tools/build-manual.py 成功，同步 8 节教程和 7 段离线媒体。git diff --check 通过（仅既有 LF/CRLF 提示）。未运行本次自由图形的实际 PNG/SVG 下载、手机真机、发布归档或远端部署；本次复用既有平面导出，整套回归中的共享导出检查已通过。

## 2026-11-06 · 新增 Codex MCP 对话创作与本机图稿联动

- 变更：新增 7 个 stdio MCP 工具：连接、读取状态、查询原生结构、原子批次编辑、撤销/重做、图稿/三视图/选择切换、SVG/工程 JSON 导出。支持对话创建或修改空间图、楼层、平面、墙壁、楼梯、爬梯、旋转楼梯、宿主空洞、路线、文字、标记及节奏曲线阶段/事件；新空间图为空，不改正式启动种子。复用 StudioModel 与 app.js 的 mutate/history，批内任一步失败全部回滚，每批一次撤销；宿主空洞和编组沿用现有关联语义。写入检查页面级 revision、锁定状态与正在进行的手动输入/拖拽/对话框；无变化的补丁保留选择且不新增历史。SVG 使用完整图稿取景和对应文字对比色图像，输出不含编辑手柄。
- 变更：新增仅监听 127.0.0.1 的 HTTP 浏览器桥接，使用随机配对令牌、Host/Origin 校验和单页面占用；提供连接状态与“断开 AI”按钮，清理超时/取消请求，防止断开后的在途轮询恢复连接。客户端仅在本机服务页面注入，原离线 HTML 保持 connect-src none，不自动接管原有网页或上传工程。默认端口 32123，占用时另选端口；文档说明按端口隔离的暂存、JSON 备份和超时后先核对状态的恢复方式。
- 变更：新增 npm MCP 启动、配置与专项验证命令；配置脚本保留其他设置，使用本机 Node/源码绝对路径生成 Git 忽略的 .codex/config.toml。本次已执行项目注册，codex mcp list 显示 level_design_toolkits 为 enabled。同步 README、内置/外部教程、MCP 接入说明和项目上下文，源码发布清单包含 MCP 说明与相关代码；未修改全局 Codex 配置。
- 影响文件：src/mcp-operations.js、src/mcp-editor.js、src/app.js、tools/mcp/、tools/build.mjs、tools/release_files.py、package.json、.gitignore、.codex/config.toml（本机配置，不提交）、.codex/project-context.md、README.md、src/help/content.json、docs/MCP对话创作.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、tests/helpers/mcp-client.cjs、tests/mcp.test.cjs、tests/browser-mcp.cjs、logs/CHANGELOG.md。
- 验证：npm run build 通过，最终离线单页 10,727,380 字节；npm test 的 31 组原有应用回归全部通过。最终构建后 node --test tests/mcp.test.cjs 的 2 组检查通过，覆盖原子失败/无效几何/重复 ID/危险字段/正交旋转矩阵、修订冲突、手动输入保护、无操作选择/历史、宿主移动/转层/删除、楼层默认颜色、编组、锁定/解锁、各类原生组件、曲线、JSON/三视图、MCP stdio 协议协商与工具清单、鉴权、Host/Origin、页面占用、超时/取消无补发及断开后的旧轮询拒绝。node tests/browser-mcp.cjs 最终在真实 Chrome 中通过 stdio→HTTP→编辑器全链路，验证中文空间图/空洞/楼梯/路线创建、失败整批回滚、手动改图冲突、输入中拒写、单次撤销/重做、三视图、MCP SVG 与网页实际 SVG 下载、节奏曲线、完整工程 JSON 导出与实际重新导入、主动断开以及原离线页零在线请求；无页面异常，已查看平面、立体与曲线截图，证据在 qa/mcp/。初轮测试驱动的隐藏输入、Host 请求与旧导出菜单选择器假设已修正，最终通过。
- 验证：npm run manual 因系统 Python 为 Microsoft Store 占位入口失败，改用本机 bundled Python 3 执行 tools/build-manual.py 成功，同步 8 节教程和 7 段离线媒体；node --test tests/changelog-hooks.test.cjs 的 15 项通过。npm run mcp:setup 与 codex mcp list 成功。git diff --check 通过（仅既有 LF/CRLF 提示）。部分 PowerShell/浏览器命令遇到 Windows 沙箱 1385 启动错误，获准后在沙箱外完成对应检查。
- 未运行：重新开启后的实际 Codex 模型对话、远端/SSH 主机、手机真机、MCP 新增路径的实际 PNG/FBX/OBJ 下载、发布归档与远端部署；本次通过独立 stdio 客户端和真实 Chrome 验证 MCP 完整链路，其他导出复用原有网页功能与整套回归。新配置需在可信项目的新 Codex 对话中加载。

## 2026-11-06 · 精简 AI 联动提示并移入画板下方状态栏

- 变更：按用户要求将连接和主动断开的提示分别简化为“AI 已连接”和“AI 已断开”，删除后缀说明。将固定悬浮提示改为画板下方 .canvas-bottom 状态栏内的普通布局，与选择信息、缩放控件并排，取消浮层背景、边框和阴影；保留“断开 AI”按钮，避免遮挡绘图区。确认当前联动画稿为空且未在编辑后，重启本机服务以加载新脚本，返回更新后的配对地址。
- 影响文件：tools/mcp/browser.js、tests/browser-mcp.cjs、logs/CHANGELOG.md。
- 验证：node --check tools/mcp/browser.js 通过。node tests/browser-mcp.cjs 最终在真实 Chrome 中通过原有 MCP 全链路，并新增精简文案及 390/720/1500px 下的位置检查，确认状态提示位于画板下方、留在状态栏内、不遮挡缩放控件、不造成横向溢出，主动断开后仅显示“AI 已断开”；已查看 qa/mcp/status-dock.png。本次实际执行了空间/曲线创建、撤销/重做、修订保护、SVG 下载、JSON 重开、断开与离线页检查。git diff --check 通过（仅既有 LF/CRLF 提示）。沙箱语法检查初次遇到 Windows 1385，获准后在沙箱外完成。
- 未运行：整套 npm test、网页重新构建与教程生成、发布归档和远端部署；本次仅修改本机服务注入的浏览器脚本与其专项测试，不涉及 dist/index.html 内嵌代码。当前应用内浏览器自动检查工具连续启动失败，已用独立真实 Chrome 完成布局验收。

## 2026-11-06 · 修复 AI 状态在底栏中偏离画板中心

- 变更：将联动状态所在底栏改为左右等宽、中间自适应的三列布局，使“AI 已连接”及断开按钮组合、“AI 已断开”文字均相对画板水平居中，不再受左侧选择信息或右侧缩放控件宽度影响。根据实际可用宽度自动将狭窄窗口的状态提示放到独立居中行，避免与缩放控件重叠，仍保持在绘图区下方。确认当前无连接中的图稿页后重启本机服务，加载更新后的注入脚本。
- 影响文件：tools/mcp/browser.js、tests/browser-mcp.cjs、logs/CHANGELOG.md。
- 验证：node --check tools/mcp/browser.js 通过；node tests/browser-mcp.cjs 在真实 Chrome 中通过，新增 390/720/1500px、长短两种选择信息、已连接与已断开两种状态的中心位置断言，均与画板中心偏差小于 1px，且不遮挡画板/缩放控件、不产生横向溢出。原有 MCP 空间与曲线编辑、撤销/重做、修订保护、SVG 下载、JSON 重开、主动断开及离线检查同时通过；已查看 qa/mcp/status-dock.png。git diff --check 通过（仅既有 LF/CRLF 提示）。
- 未运行：整套 npm test、网页重新构建、教程生成、发布归档和远端部署；本次改动仅涉及服务注入的状态栏布局及专项浏览器检查，不改变离线单页内嵌代码或工程数据。

## 2026-11-06 · 修复删除组件后楼层多选范围被重置

- 变更：先选中楼层 A，再通过 Ctrl、Command 或 Shift 额外选中楼层 B，删除 B 的组件后继续保留原有楼层显示范围，不再退回只显示当前楼层 A。Delete、Backspace、属性面板删除按钮及剪切共用此行为；删除后清空组件选择，宿主仍携带附属空洞一起删除，每次操作保留一次撤销/重做语义。
- 影响文件：src/app.js、tests/verify-floor-list.cjs、tests/browser-floor-list.cjs、dist/index.html、logs/CHANGELOG.md；本次浏览器证据在 qa/floor-list/。
- 验证：新增回归在修复前以“Delete keeps both floors selected”断言失败，复现楼层选择由 A、B 变为 A；修复后 npm run build、node tests/verify-floor-list.cjs 均通过，覆盖 Ctrl/Shift/Command 多选、四种删除入口、剩余组件的列表/画布显示、楼层 A 数据不变、宿主空洞及完整工程的单次撤销/重做。node tests/browser-floor-list.cjs 在真实 Chrome 中通过，实测 Delete、属性面板删除和 Ctrl+X 后两层仍高亮且剩余组件可见，同时通过原有列表排序、三视图、响应式布局和实际 SVG/PNG 导出检查；无页面异常和网络请求，已查看 multi-floor-after-delete.png。源码与测试的 git diff --check 通过，仅有既有 LF/CRLF 提示。楼层专项与浏览器命令遇到 Windows 沙箱 1385 启动错误后，在获准的沙箱外完成。
- 未运行：教程生成、发布归档和远端部署；本次修复不改变操作说明或工程格式。
- 验证（整套回归）：本次 npm test 的 31 组应用回归全部通过，包含组件与楼层列表、空间交互、三视图变换、宿主空洞、工程历史、几何缓存、切割与集合运算、FBX/OBJ 导出及旧工程兼容。

## 2026-11-06 · 立体图左下角新增世界坐标轴指示器

- 变更：立体图画布左下角显示红色 X、绿色 Y、蓝色 Z 坐标轴，直接使用当前场景相机的投影方向，随右键转头、方位/俯仰调整及预设视角同步旋转。指示器固定屏幕位置与大小，平移、前进或后退不会改变其尺寸；轴线按深度排列，文字带图稿背景描边，接近轴向或俯仰极限时保持有限坐标。WebGL 与 SVG 回退渲染均显示，空工程、平面图、立面图及曲线图自动隐藏。
- 变更：底部控制栏及绘制提示为左下角指示器留出位置，窄屏下不相互重叠；指示器允许鼠标穿透，不进入图稿 SVG、JSON 或撤销历史。同步内置帮助、外部教程和离线网页。
- 影响文件：src/camera-navigation.js、src/editor.html、src/editor.css、src/help/content.json、tests/browser-orientation.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html、logs/CHANGELOG.md；浏览器证据在 qa/orientation/。
- 验证：npm run build 通过；使用 bundled Python 3 执行 tools/build-manual.py 通过（8 节教程、7 段离线媒体）。node tests/verify-camera-navigation.cjs 通过；npm test 整套应用回归通过，覆盖相机、三视图变换、吸附、属性、组件与楼层列表、导出、切割/集合运算、自由绘制及几何缓存。
- 验证：node tests/browser-orientation.cjs 在真实 Chrome 中通过实际右键转头、W 前进与中键平移，核对指示方向与场景世界轴一致、25 组方位/俯仰组合及预设视角、鼠标穿透、JSON/历史/图稿 SVG 隔离；1600/720/390px、深浅主题及深浅图稿背景下均位于画布左下角，文字无裁切、控制栏与路线提示无重叠，切换视图正确隐藏，SVG 回退保留三轴。无页面异常或在线请求，已查看桌面浅色、窄屏深色及 SVG 回退截图。初轮脚本点击窄屏隐藏菜单超时，改用实际 L 快捷键后通过。
- 验证：git diff --check 通过，仅有既有 LF/CRLF 提示。相机专项、浏览器检查及差异读取遇到 Windows 沙箱 1385 启动错误后，获准在沙箱外完成。
- 未运行：手机真机、浏览器实际 PNG/SVG 下载、发布归档及远端部署；本次为画布独立辅助层，已核对其不在图稿 SVG 内，并通过原有导出自动回归。

## 2026-11-06 · 修复集合与切割结果的轮廓及组件吸附

- 变更：平面、墙壁与集合实体的选中轮廓改为根据当前视图中的实际材料面生成，保留凹口、贯穿孔及分离区域，不再用凸包跨接空白区域；补齐集合实体和墙体合并面上内孔边缘的描边。选中轮廓保持细虚线，通过外侧遮罩限制实际线宽并采用平头虚线，修正初版粗黑轮廓和圆头填满虚线间隙的问题。
- 变更：集合实体可与普通实体及其他集合实体双向吸附，也可连接楼梯、爬梯和旋转楼梯。墙体吸附直接采集实际几何边缘，保留切割后的斜边、异形占地和开口；平面内部开口边同时作为移动/旋转/尺寸吸附的来源和目标。单独编辑墙体开口时排除其自身原始边缘，避免自吸附干扰。保留网格优先、Ctrl 暂停、可见性与楼层范围、立面深度过滤及原有撤销/取消语义。
- 影响文件：src/move-snapping.js、src/render.js、src/render-features.js、src/advanced-render.js、src/advanced-interactions.js、src/help/content.json、tests/verify-result-boundaries.cjs、tests/browser-result-boundaries.cjs、package.json、dist/index.html、docs/使用说明.md、docs/使用说明.html、logs/CHANGELOG.md；浏览器证据位于 qa/result-boundaries/ 与 qa/sets/。
- 验证：新增专项回归在修复前以集合实体边缘未纠正吸附位移失败；修复后 npm run build、node tests/verify-result-boundaries.cjs 与 npm test 全部通过，整套共 32 组，覆盖双向集合吸附、楼梯类连接、集合旋转/缩放、实际斜墙边、内孔来源/目标、孔边描边长度、三视图轮廓、旧工程与几何缓存。完整回归期间发现并修复了墙体开口尺寸自吸附问题，复跑通过。node tests/browser-result-boundaries.cjs 在真实 Chrome 中通过，覆盖真实拖动、提示线、Ctrl/Esc、单次撤销/重做、裁剪内孔吸附，以及凹口/孔洞/分离区域的像素检查；追加线宽与虚线间隙像素断言通过，已查看最终 notch-plan.png 和 hole-solid.png。node tests/browser-sets.cjs 通过，包含真实集合菜单、编辑、保存恢复、8 种布局及 PNG/SVG/OBJ/FBX 实际下载，独立读取器确认体积、空腔和内壁；无页面异常或网络请求。使用实际 Python 运行 tools/build-manual.py，同步生成 8 节教程与 7 段离线 GIF。git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：发布归档和远端部署；本次交付为本地构建网页与同步教程。

## 2026-11-06 · 优化平面缩放平移与立体视角刷新

- 变更：平面图和立面图平移、缩放时复用投影、命中数据和图稿 SVG 节点，只更新取景、网格、参考线、对比色及编辑辅助层；普通编辑、撤销重做和切换图稿/视图时重建缓存。高频鼠标输入和键盘相机移动合并到显示帧，释放视角拖动时不再重建整套侧栏及场景；拖动期间复用视窗尺寸，窗口调整后重新测量。
- 变更：立体图缓存实体的共享世界顶点、面法线和包围范围，选择轮廓直接投影已有数据，整层选择时复用 GPU 包围范围计算手柄基点。保留宿主空洞、结构开口及独立空洞选择，并兼容工作区同期新增的材料轮廓 regions 数据。凸包顶点去重改用数值空间分桶，保持原有 epsilon 与首次出现规则。新增 npm run test:viewport，提供确定性缓存/历史回归和真实 Chrome 视角压力采样。
- 影响文件：src/app.js、src/interactions.js、src/camera-navigation.js、src/webgl-viewport.js、src/world-transform.js、src/geometry.js、src/render.js、src/render-features.js、src/view-features.js、src/advanced-render.js、package.json、tests/viewport-navigation.test.cjs、tests/browser-viewport-performance.cjs、dist/index.html、logs/CHANGELOG.md；本机性能记录及截图位于 qa/viewport-performance/。
- 验证：npm run build 通过；最终构建的 npm test 全部 32 组通过。node --test tests/viewport-navigation.test.cjs 通过，覆盖高频平移/滚轮合并、图稿节点和投影复用、命中一致、缩放标签、模型与历史隔离、编辑/撤销/重做/切换图稿与视图失效，以及 50 组旧版凸包结果对照。node tests/verify-camera-navigation.cjs、node tests/verify-world-move.cjs 通过；node tests/browser-camera-navigation.cjs 在真实 Chrome 中通过。
- 验证：node tests/browser-viewport-performance.cjs comparison-before --baseline 与 node tests/browser-viewport-performance.cjs comparison-after --expect-reuse 完成同机采样。240 个混合实体、宿主空洞及结构开口、每帧 4 次输入的场景中，平面/立面平移帧间隔中位数分别由 834.1/934.2 ms 降至 16.7/33.3 ms，整层选择后的立体旋转由 767.6 ms 降至 99.6 ms；平面/立面平移与缩放不再调用组件几何或重建投影，立体 96 次输入合并为 24 次 GPU 绘制且几何调用为 0，96 个材料轮廓与完整场景路径一致。大量组件全选时的材料轮廓追踪和 SVG 绘制仍有开销，数值不代表任意工程或硬件的固定帧率。
- 验证：node tests/browser-result-boundaries.cjs 最终独立两次通过真实拖动、孔洞/凹形/分离材料的像素检查、三视图和历史；中间一次孔洞边界像素断言未通过，保留原断言复跑通过。额外运行工作区同期新增的 node tests/browser-selection-dashes.cjs，立体图 maxRun=28 的虚线长度断言仍未通过，该专项未纳入 npm test，尚需在对应轮廓调整中复核。git diff --check 通过，仅有既有 LF/CRLF 提示。Windows 沙箱 1385 启动失败的必要命令获准后在沙箱外执行。
- 未运行：手机真机、浏览器实际 PNG/SVG 下载、教程生成、发布归档和远端部署；本次更新本地离线网页，已运行既有自动导出回归。

## 2026-11-06 · 修复复杂组件选中虚线反复叠成黑线

- 变更：修正仅减小线宽仍会叠黑的问题。先将选中组件各投影面的三像素描边外扩范围合并，求出完整闭合轮廓，再统一绘制一套 2.5 像素细虚线；虚线不再在每个分面重新起笔，也不会因透视下的密集台阶、相邻细缝或重合边缘互相填满间隙。轮廓结果按组件、投影和显示比例缓存，保留原材料遮罩及可见的凹口、孔洞和分离区域，模型、吸附及工程数据不变。透视 WebGL 选中路径同步提供投影区域；补正内孔向内偏移时的负数斜接上限。
- 影响文件：src/advanced-interactions.js、src/render-features.js、src/webgl-viewport.js、tests/verify-result-boundaries.cjs、tests/browser-selection-dashes.cjs、dist/index.html、logs/CHANGELOG.md；浏览器证据位于 qa/selection-dashes/ 和 qa/result-boundaries/。
- 验证：新增 node tests/browser-selection-dashes.cjs 在修复前复现 48 面集合实体的边缘间隙率为 0、连续黑色采样长度为 340；最终修复后通过，16/48 面案例的相同直边采样间隙率约 41.5%、最长黑段为 9，三视图及滚轮缩放后的整圈采样间隙率约 42%–46%，最长黑段为 7–16，无页面异常，已查看最终立面与透视截图。node tests/verify-result-boundaries.cjs 通过，新增 48 片分面合并为一条四角轮廓、孔洞、反向绕序、重叠区域和点接触的独立点位判断，原有集合/裁剪吸附、历史及导出辅助元素排除检查保持通过。轮廓合并初版完成后执行 npm test，32 组全部通过；随后完成描边外扩范围合并的最终调整，重新执行 npm run build、node tests/verify-result-boundaries.cjs、node tests/browser-selection-dashes.cjs 和 node tests/browser-result-boundaries.cjs，全部通过。git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：本次浏览器实际导出下载、教程重建、发布归档及远端部署；此次只修复选中辅助轮廓，原有操作说明继续适用，已由专项检查确认辅助轮廓不进入导出 SVG。

## 2026-11-12 · 修复立体大小编辑近距离镜头卡顿

- 变更：立体图选中实体按 R 进入大小编辑后，尺寸包围框的虚线边先按近裁剪面及当前视野裁剪再投影，避免镜头靠近或穿过角点时产生超长离屏 SVG 虚线，引发浏览器绘制卡顿；保留原有尺寸拖动、角点与历史语义。
- 影响文件：src/world-transform.js、tests/browser-size-near-camera.cjs、dist/index.html、logs/CHANGELOG.md。
- 验证：npm run build 通过；npm test 全部 32 组通过；node tests/browser-size-near-camera.cjs 在真实 Chrome 中通过，覆盖按 R、镜头距基点 300/100/30/5/1.01/0.5/-5 的近裁剪面跨越，断言所有虚线边坐标限制在视野内，组件数据及撤销记录不变，无页面异常；git diff --check 通过（仅既有 LF/CRLF 提示）。
- 未运行：实际鼠标尺寸拖动的浏览器专项、实际文件下载、教程重建、发布归档和远端部署；尺寸拖动由自动回归覆盖，本次未改变操作方式及导出逻辑。

## 2026-11-12 · 默认关闭网格吸附

- 变更：网页启动时“网格吸附”默认不勾选，仍可手动开启；同步内置帮助、外部教程与项目上下文说明。
- 影响文件：src/editor.html、src/help/content.json、tests/verify-grid-snapping.cjs、.codex/project-context.md、dist/index.html、docs/使用说明.md、docs/使用说明.html。
- 验证：npm run build 通过；node tests/verify-grid-snapping.cjs 通过（含启动默认关闭断言及手动开启后的吸附回归）；npm run manual 因系统 Python 占位入口失败，改用 C:/Users/Prtswang/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe -X utf8 tools/build-manual.py 通过。未运行全套回归与真实浏览器检查，原因：本次仅调整启动复选框默认值，已运行对应网格回归。

## 2026-11-12 · 新增三视图切换快捷键

- 变更：空间图按 Shift＋1、Shift＋2、Shift＋3 分别切换平面图、立面图、立体图，识别主键盘物理数字键、Shift 产生的符号及数字小键盘。复用现有视图按钮流程，取消未完成的绘制或拖动、停止相机漫游并重置工具；不增加撤销记录。普通数字键仍按列表顺序切换楼层，文字输入、输入法组合、弹窗、按键重复及额外 Ctrl/Command/Alt 组合不会触发视图切换，空工程与曲线图忽略此快捷键。同步内置帮助、外部教程与离线网页。
- 影响文件：src/keyboard.js、src/app.js、src/help/content.json、docs/使用说明.md、docs/使用说明.html、dist/index.html、logs/CHANGELOG.md。
- 验证：npm run build 通过；使用 C:/Users/Prtswang/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe -X utf8 tools/build-manual.py 同步生成 8 节教程与 7 段离线媒体。node tests/verify-floor-list.cjs、node tests/verify-camera-navigation.cjs、node tests/verify-world-move.cjs 均通过；git diff --check 通过（仅既有 LF/CRLF 提示）。
- 验证：PowerShell 内联 Node/Playwright 在真实 Chrome 中通过 Shift＋1/2/3 切换，检查按钮高亮、透视相机、选择/楼层/工程及历史保持、原数字楼层快捷键、五类输入控件和图内文字、弹窗保护、绘制及拖动取消、漫游停止、空工程与曲线图；合成键盘事件补查符号键、小键盘、缺省 code、IME、重复键及修饰键保护。无页面异常或网络请求。首轮检查将 Playwright 输入字符固定预期为 #，实际为 3；修正测试驱动的字符预期后完整复跑通过。
- 未运行：整套 npm test、真实输入法候选操作、实际文件导出下载、发布归档和远端部署；本次为局部快捷键接入，已运行相关楼层/相机/空间移动回归和真实浏览器检查，未改变模型、导出或发布流程。

## 2026-11-12 · 补齐平面近距离选中轮廓与高度参考线裁剪

- 变更：按“立体图选中平面 → R → 按住右键＋W 靠近”继续定位，确认上次只裁剪尺寸包围框仍遗漏了选中材质轮廓与楼层高度参考线；两者在贴近平面时仍生成超长离屏 SVG 虚线。新增按视野裁剪描边的公共方法，仅绘制可见线段，保留原轮廓累计长度对应的虚线相位，避免在视野边界增加假轮廓；尺寸编辑、相机控制、工程数据与撤销语义不变。
- 影响文件：src/render-features.js、src/advanced-interactions.js、src/webgl-viewport.js、tests/verify-result-boundaries.cjs、tests/browser-size-near-camera.cjs、dist/index.html、logs/CHANGELOG.md。
- 验证：npm run build 通过。首次 npm test 在 verify-v10.cjs 的双击改名时序断言失败；单独 node tests/verify-v10.cjs 通过，停止性能采样后再次顺序执行 npm test，全部 32 组通过。新增轮廓回归覆盖跨视野线段、不生成视野边界假轮廓、保留累计虚线相位、完整可见轮廓保持原路径和极大离屏坐标。
- 验证：node tests/browser-size-near-camera.cjs 在真实 Chrome 中通过；使用独立单平面/墙壁场景，覆盖中心和角点附近 300/100/30/5/1.01/0.5/-5 距离，每点连续 8 帧，检查全部显示的虚线层坐标受限；实际按 R、右键＋W 连续移动 90 帧，平面/墙壁帧间隔中位数分别约 16.7/16.6 ms，GPU 几何与场景无重建，工程及历史不变，无页面异常。node tests/browser-selection-dashes.cjs 通过，原有多面实体虚线在三视图及缩放后仍保留间隙；已查看最终单平面近距离截图。
- 验证：本机 node .build/probe-size.cjs --uncut 与 node .build/probe-size.cjs 对相同单平面场景进行裁剪关闭/开启对照，每距离 12 帧，距平面中心 5 单位时刷新耗时中位数由 115.3 ms 降至 16.7 ms，30 单位处由 93.6 ms 降至 16.7 ms。专项报告、对照数据及截图位于 qa/size-near-camera/；git diff --check 通过，仅有 LF/CRLF 提示。
- 本修复未运行：实际导出下载专项、教程重建、发布归档及远端部署；操作方式与导出路径未改变，导出辅助元素排除已由自动回归覆盖。

## 2026-11-12 · 立体图完整实体顶点独立编辑

- 变更：立体图按 V 或选择“顶点”显示实体所有面的顶点，方形平面/墙体显示八角；平面、墙壁、楼梯、爬梯、旋转楼梯及集合实体可独立拖动单个顶点，沿当前屏幕平面移动，支持网格吸附及 Ctrl 暂停。首次实际拖动将参数化组件烘焙为自由形体，保留名称、楼层、颜色、编组及宿主空洞的几何；一次拖动一次历史，Esc 取消和撤销可恢复原组件、附属空洞。隐藏/锁定附属空洞时不允许烘焙编辑。独立空洞与路线沿用原有节点编辑路径。
- 变更：自由形体转换时清除椭圆、曲边、墙体占地等旧参数，修复圆形/椭圆编辑后保存恢复不一致；自由顶点实体使用 freeVertices 标记保留三角面，不再将变形后的圆形顶面合并成不可三角化的多边形，修复倾斜圆形拖动中的页面异常。透视边中点按真实三维中点投影，近裁剪面后不绘制顶点手柄。同步内置帮助、外部教程和项目行为说明。
- 影响文件：src/app.js、src/interactions.js、src/set-geometry.js、src/keyboard.js、src/help/content.json、tests/browser-solid-vertices.cjs、tests/verify-world-move.cjs、tests/verify-mesh-export.cjs、.codex/project-context.md、.codex/rules/editor-behavior.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、logs/CHANGELOG.md。保留工作区其他任务已有改动。
- 验证：npm run build 通过；主体接入后的 npm test 全部 32 组通过（已将旧版“立体图顶点始终禁用”断言更新为本次功能预期）。圆形最终修复后，node tests/browser-solid-vertices.cjs 在真实 Chrome 中通过普通/倾斜实体、圆形及椭圆的完整角点、仅单个顶点改变、原始参数清理、原子撤销/重做、Esc、宿主空洞烘焙与恢复、三视图及 JSON 一致性，无页面异常；截图在 qa/solid-vertices/，已查看倾斜圆形截图。node tests/verify-sets.cjs 与 node tests/verify-mesh-export.cjs 通过；新增变形圆形 OBJ/FBX 通过独立 Three.js 读取、三角形数量/法线/边界及闭合网格检查，实际序列化文件在 qa/mesh-export/deformed-circle.obj 与 deformed-circle.fbx。
- 验证：使用 C:/Users/Prtswang/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe -X utf8 tools/build-manual.py 同步生成教程；git diff --check 通过（仅既有 LF/CRLF 提示）。未运行浏览器实际导出下载、PNG/SVG 文件专项及发布部署：本次已验证三视图渲染、网格序列化与独立读取，未修改下载或发布流程。

## 2026-11-12 · 立体图基本形体工具与拖动放置

- 变更：左侧新增“立体”菜单，包含立方体、锥体、圆柱体、球体，仅在空间图的立体图视图且当前楼层可见时启用。按住左键在当前楼层拖出范围，显示实际形体预览，松开创建并选中，可连续放置；较长边决定初始边长或直径，四种形体初始三轴尺寸相同。使用当前楼层高度和默认配色，支持网格与 Ctrl/Command 暂停吸附。预览不写入工程或导出，单击不创建；Esc、右键、指针取消/丢失捕获、失焦、切换工具/视图/楼层/图稿或撤销可取消，其他指针不能提交或取消当前手势。
- 变更：四种形体使用已有闭合 solid.mesh 格式保存，按各自中文名称递增编号，并在列表显示对应图标、属性显示形体名称；沿用 W/E/R、顶点编辑、三视图、JSON、颜色、集合运算和 PNG/SVG/FBX/OBJ 导出。“立体 / 集合实体”筛选包含这些形体。同步内置帮助、外部教程与项目入口说明，正式种子保持空工程。
- 影响文件：src/primitive-geometry.js、src/primitive-tool.js、src/model.js、src/app.js、src/advanced-interactions.js、src/interactions.js、src/editor.html、src/keyboard.js、src/ui-shell.js、src/usage-help.js、src/help/content.json、tools/build.mjs、package.json、tests/verify-primitives.cjs、tests/browser-primitives.cjs、.codex/project-context.md、docs/使用说明.md、docs/使用说明.html、dist/index.html、logs/CHANGELOG.md。保留工作区其他任务的文字编辑改动。
- 验证：npm run build 通过；本次 npm test 全部 33 组通过（新增 verify-primitives 并接入 npm test）。最终构建后 node tests/verify-primitives.cjs 再次通过，覆盖闭合边/法线/体积/尺寸、楼层颜色、四方向放置、网格/Ctrl、快速松手采样、预览隔离、连续创建、撤销重做、取消、指针归属、JSON 和三视图及 W/E/R/V 手柄。
- 验证：最终构建后 node tests/browser-primitives.cjs 在真实 Chrome 中通过四种菜单与实际鼠标拖动、GPU 显示、尺寸属性编辑、撤销重做、Esc/右键取消、JSON/三视图、窄屏菜单与返回画布。实际下载 PNG/SVG/FBX/OBJ；两个模型文件通过独立 Three.js 读取，均包含四个实体且坐标有限；SVG 排除预览与编辑手柄。已查看桌面、拖动预览、窄屏菜单及实际 PNG。证据在 qa/primitives/，无页面异常或网络请求。初轮测试修正了网格起点取整、水平射线构造、真实鼠标亚像素尺寸误差及菜单动画截图时机的驱动预期，完整复跑通过。
- 验证：使用 C:/Users/Prtswang/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe -X utf8 tools/build-manual.py 同步生成 8 节教程和 7 段离线媒体。未运行发布归档与远端部署：本次交付本地离线网页，不涉及发布附件或上线。

## 2026-11-12 · 修复选中球体的轮廓计算掉帧

- 变更：定位到选中球体每次刷新都对数百个投影面执行多边形合并。GPU 几何建立时缓存凸性检查，逐面验证全部顶点而非仅信任 primitive 标签；经过验证且未被近裁剪的基本形体使用整体凸轮廓和单一遮罩，避免逐面求交合并。带凹面、自由顶点、空洞或近裁剪时保留完整材质轮廓路径。立体形体放置仅使用当前楼层平面，不再为预览和鼠标按下重复构建立体 SVG 场景，继续复用 GPU 缓存。
- 影响文件：src/webgl-viewport.js、src/advanced-interactions.js、src/app.js、tests/browser-sphere-performance.cjs、dist/index.html、logs/CHANGELOG.md。
- 验证：npm run build 通过。node tests/browser-sphere-performance.cjs --baseline 对保存于 .build/primitives-before-performance.html 的优化前网页测得普通选择刷新中位数 109.8 ms、12 次刷新执行 12 次轮廓合并，创建工具保持激活时还重建立体 SVG 场景 12 次。最终构建后 node tests/browser-sphere-performance.cjs 测得普通选择刷新中位数 15.6 ms，移动/大小/顶点/保持球体工具分别约 13.8/16.4/28.8/14.5 ms；五种模式均没有逐面合并、立体 SVG 场景重建或 GPU 几何重建。真实右键＋W 导航帧间隔中位数由约 43.9 ms 降至 16.8 ms，工程与历史保持不变。
- 验证：同一 Chrome 专项以 961 个采样点核对快速轮廓与真实投影材质一致，检查近裁剪球体及故意保留球体标签的凹实体均回退到完整轮廓。最终 node tests/browser-primitives.cjs 与 node tests/verify-primitives.cjs 复跑通过；无页面异常。性能前后报告和截图在 qa/primitives/sphere-performance-before.json、sphere-performance-after.json。首轮近裁剪夹具误将相机放进封闭球体内部，改为处于最前顶点外 0.5 单位后验证通过。
- 未运行：远端部署与跨设备性能基准；本次性能数字为本机 Chrome 的同场景测量。

## 2026-11-12 · 修复文字放置焦点与 Esc 退出文字工具

- 变更：文字工具单击画布放置后，阻止鼠标默认聚焦行为覆盖行内编辑焦点，保留默认文字全选，可立即键入替换内容。文字编辑框、字号输入框及文档键盘入口统一取消编辑；按一次 Esc 恢复本次编辑前的文字与字号，退出文字创建并返回选择工具，将焦点交回画布，后续点击不再继续放置文字。保留输入法组合期间的 Esc / Enter 保护及原有创建、内容与字号的撤销重做语义；同步内置帮助、外部教程和离线网页。
- 影响文件：src/app.js、src/text-editing.js、src/help/content.json、tests/browser-text-editing.cjs、dist/index.html、docs/使用说明.md、docs/使用说明.html、logs/CHANGELOG.md。保留工作区其他任务已有改动。
- 验证：新增 node tests/browser-text-editing.cjs 在修复前复现 pointerdown 后行内编辑焦点丢失；修复后在真实 Chrome 中完整通过，覆盖平面图、立体图、曲线图及 700px 窄屏的菜单选择、按下/松开焦点、默认文字替换、直接中英文输入、字号调整、Ctrl＋Enter 提交、创建/编辑的撤销重做、字号框与文字框内一次 Esc 退出、退出后画布点击不再创建文字、已有文字实际双击编辑及取消、焦点移至画布后的文档 Esc 和放置前 Esc。中文输入法组合事件使用模拟事件检查保护，无页面异常或网络请求；报告及已查看的截图位于 qa/text-editing/。首次扩展撤销断言遇到曲线对象 floor: undefined 与 JSON 历史省略字段的比较差异，将测试对象按工程 JSON 语义规范化后完整重跑通过。
- 验证：npm run build 通过；node tests/verify-v9.cjs、node tests/verify-v10.cjs 通过；npm test 全部 33 组应用回归通过。使用 C:/Users/Prtswang/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe -X utf8 tools/build-manual.py 同步生成 8 节教程与 7 段离线媒体；内联 Node 校验确认内置帮助与两份外部教程的文字说明一致、7 组 GIF/PNG 资源齐全。git diff --check 通过，仅有既有 LF/CRLF 提示。
- 未运行：操作系统真实中文输入法候选交互、浏览器实际导出下载、发布归档及远端部署；本次修复文字焦点与退出流程，输入法组合保护由事件回归覆盖，导出逻辑未改变。

## 2026-12-01 · 修复曲线图属性标题栏的主题配色

- 变更：曲线图右上角“属性与设置”标题栏沿用空间图的主题底色、标题色和英文标签色，切换界面主题时同步更新。窄屏打开属性面板后也使用相同配色。
- 影响文件：src/endfield-shell.css、docs/UI设计说明.md、tests/browser-ui-shell.cjs、dist/index.html。
- 验证：npm run build 通过。使用 Playwright 驱动本机 Chrome 对照 HEAD 与重建页面，360px 和 1440px 窗口下均复现原版浅色主题黑底（#2d2e2a），修复版浅色底为 #efefea、深色底为 #242521，标题和英文标签颜色均符合主题。
- 验证：node tests/browser-ui-shell.cjs 的新增深浅主题配色断言修复后通过。整套界面检查随后在手机按钮 44px 触控尺寸断言处失败；原版与修复版的撤销、重做、主题切换按钮宽度同为 39.59375px。未运行 npm test，本次改动仅涉及标题栏样式。

## 2026-12-01 · Logo 下方横线增加紫色和青色短段

- 变更：顶栏下方的 3 px 横线从左起依次显示 48 px 紫色、48 px 青色，其余宽度沿用原有信号黄。紫色和青色取自参考图。
- 影响文件：src/endfield-shell.css、dist/index.html。
- 验证：npm run build 通过。逐像素核对本次 Chrome 截图，390 px 与 1440 px 宽度的深浅主题均显示预期的三段颜色、长度和厚度（各 RGB 通道容差 1）。node tests/browser-ui-shell.cjs 在已有的手机按钮 44 px 触控尺寸断言处停止，实测部分按钮宽 39.59375 px。未运行 npm test，本次仅调整顶栏边线样式。

## 2026-12-01 · 补齐 Logo 横线开头的深灰色短段

- 变更：顶栏横线从左到右依次为深灰、紫、青、黄。深灰色从参考图取样为 #505050，前三段各长 48 px，黄色延伸到右边缘，全线厚 3 px。
- 影响文件：src/endfield-shell.css、dist/index.html。
- 验证：npm run build 通过。使用 Playwright 驱动 Chrome 打开新构建并逐像素检查横线，390 px 和 1440 px 两种屏宽下的深浅主题均通过颜色、分界和厚度检查。未运行全套回归，本次改动仅涉及顶栏边线配色。

## 2026-12-01 · 精简曲线图标题与画布工具栏

- 变更：删除曲线图标题下方的“曲线图 / 阶段与事件”小字。曲线图的画布工具栏只显示左侧“曲线图”，隐藏右侧整组吸附、网格、背景与取景控件；切换回空间图时自动恢复对应工具。同步更新界面设计说明、内外教程和离线网页。
- 影响文件：src/app.js、src/editor.html、src/editor.css、src/endfield-shell.css、src/help/content.json、tests/browser-toolbar.cjs、docs/UI设计说明.md、docs/使用说明.md、docs/使用说明.html、dist/index.html。
- 验证：npm run build 通过；node tests/browser-toolbar.cjs 在 Chrome 通过，覆盖曲线图在 390px 与 1440px 宽度下的标题、可见工具及切回空间图后的控件，另检查空间三视图 60 组窗口与主题组合。npm test 全部 33 组通过。npm run manual 遇到系统 Python 商店占位入口，改用本机已有 Python 执行 tools/build-manual.py 成功，生成 8 节教程与 7 段离线 GIF；rg 确认新说明出现在内置帮助、离线网页及两份外部教程。未运行发布归档，本次交付为本地界面修改。

## 2026-12-01 · 新增流程图，统一流程图与曲线图的 Apple 风格图稿

- 变更：在首页和“新增图稿”中提供流程图。“流程”工具组可将开始/结束、处理、判断、输入/输出四种符号拖到画板，也支持点击放置和拖出指定尺寸。属性栏可转换类型、编辑文字及配色。选中符号后，四向圆形加号各可创建一个处理符号和指向它的箭头，一次撤销可同时收回两者。
- 变更：箭头工具可点选或拖接两个符号。箭头属性可更换端点、直线/直角路径、箭头位置及大小、线宽、线型、颜色和逐行分支条件。符号移动或转换后，连接跟随边界；复制成组符号会重建其内部连接，删除符号会清理关联箭头。流程图支持 JSON、暂存、撤销重做和 PNG/SVG 导出。
- 变更：两类图稿共用系统字体与蓝色强调。流程符号使用浅灰填充、细描边，曲线图采用分层字重、淡网格、空心事件节点和按线色绘制的渐变填充。已有工程保存的线色和字号继续生效，编辑手柄与加号只在画板显示。
- 影响文件：src/model.js、src/model-features.js、src/geometry.js、src/render.js、src/flowchart.js、src/flowchart-tools.js、src/app.js、src/interactions.js、src/advanced-interactions.js、src/editor.html、src/endfield-shell.css、src/ui-shell.js、src/export-preview.js、src/usage-help.js、src/help/content.json、src/mcp-*.js、tools/mcp/tools.mjs、tools/build.mjs、tests/browser-flowchart.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html。
- 验证：npm run build、npm test、npm run test:mcp 通过。node tests/browser-flowchart.cjs 在真实 Chrome 中验证工具栏拖放、四向扩展、取消、符号转换、连线、条件、多对象粘贴及端点重映射、历史恢复、窄屏创建，以及混合工程 JSON 下载、导入和刷新恢复。实际下载并查看了曲线图和流程图的 PNG，同时检查两类 SVG 的样式和编辑控件排除。node tests/browser-empty-project.cjs、node tests/browser-tool-groups.cjs、node tests/browser-endfield-workbench.cjs 通过。npm run manual 首次因系统 Python 是商店占位入口而失败，改用本机内置 Python 执行同一 tools/build-manual.py 后成功生成两份教程。浏览器验收使用本机 Chrome，未运行 Safari 或 Firefox。

## 2026-12-02 · 三类图稿共用绘图工具栏并对调建模与顶点

- 变更：空间图、曲线图和流程图共用左侧“工程图稿”下方的绘图工具栏。“选择”“移动”“平移”位置固定，其他工具按图稿类型显示。空间图的“建模”在“顶点”之前，顶点保留 V 快捷键。楼层区移至工具栏下方。
- 影响文件：`src/editor.html`、`src/ui-shell.js`、`src/endfield-shell.css`、`src/help/content.json`、`docs/使用说明.md`、`docs/使用说明.html`、`dist/index.html`、`tests/browser-shared-toolbar.cjs`。
- 验证：`npm run build` 通过。系统 `npm run manual` 找不到 Python，改用 Codex 自带 Python 执行 `-X utf8 tools/build-manual.py`，成功生成两份说明。`node tests/browser-shared-toolbar.cjs`、`node tests/browser-freehand.cjs`、`node tests/browser-flowchart.cjs`、`node tests/browser-primitives.cjs` 均通过。`npm test` 在 `verify-spatial-update.cjs` 的平面圆柱体创建断言处中止，后续项未运行。`node tests/browser-tool-groups.cjs` 的平面盒体创建断言失败，在 Chrome 中恢复原工具栏顺序后仍可复现。

## 2026-12-02 · 适配窄屏和矮窗口的属性与设置面板

- 变更：窗口较矮时压缩标题和分组间距。滚动属性面板时，组件属性和图稿设置页签固定在顶部，切换后从新页签顶部开始。面板较窄时将变换项标题放在三轴数值上方，增加可读宽度，手机宽度下放大数值输入的触控区域。
- 影响文件：`src/endfield-shell.css`、`src/ui-shell.js`、`src/help/content.json`、`tests/browser-property-inspector.cjs`、`dist/index.html`、`docs/使用说明.md`、`docs/使用说明.html`。
- 验证：`npm run build` 成功。系统 `python` 为商店占位程序，改用 Codex 自带的 Python 运行 `python -X utf8 tools/build-manual.py`，内外说明同步成功。`node tests/verify-property-inspector.cjs` 通过，`node tests/browser-property-inspector.cjs` 在 Chrome 通过，覆盖 10 种窗口尺寸的深浅主题、三轴数值宽度、窄屏录入和滚动后切换页签。`node tests/browser-ui-shell.cjs` 因现有用例访问已移除的 `data-tool="plane"` 按钮超时。未运行全量回归和实体手机验证，本次以面板专项回归与 Chrome 窗口模拟验证。

## 2026-12-02 · 三类图稿始终显示完整绘图工具栏

- 变更：空间图、曲线图和流程图均显示完整绘图工具栏，按钮和工具组的位置固定，当前不可用的工具呈灰色。工具组继续按需展开。
- 影响文件：`src/editor.html`、`src/ui-shell.js`、`src/help/content.json`、`docs/使用说明.md`、`docs/使用说明.html`、`dist/index.html`、`tests/browser-shared-toolbar.cjs`。
- 验证：`npm run build`、使用 Codex 自带 Python 运行 `-X utf8 tools/build-manual.py`、`node tests/browser-shared-toolbar.cjs`、`node tests/browser-flowchart.cjs` 和 `git diff --check` 均通过。未运行全量回归，本次改动仅涉及工具栏显示和使用说明。

## 2026-12-02 · 桌面右栏随窗口宽度连续伸缩

- 变更：将桌面布局下组件列表与属性面板共用的右栏从分档固定宽度改为随视口连续伸缩，限制最小和最大宽度以兼顾数值输入与画布空间。990px 及以下使用全宽的属性面板。
- 影响文件：`src/endfield-shell.css`、`tests/browser-property-inspector.cjs`、`dist/index.html`。
- 验证：`npm run build`、`node tests/browser-property-inspector.cjs`、`node tests/browser-sidebar-width.cjs` 均通过。Chrome 实测窗口宽度 1024、1440、1920px 时右栏约为 326、380、442px，覆盖 1250px 档位交界、窄屏面板、深浅主题和侧栏滚动。未运行全量应用回归，本次改动限于布局列宽。

## 2026-12-02 · 收窄桌面右栏

- 变更：减小桌面右栏整体宽度、随视口增长的幅度和最大宽度。紧凑布局下减少三轴数值框的横向内边距，给数值留出输入空间。
- 影响文件：`src/endfield-shell.css`、`tests/browser-property-inspector.cjs`、`dist/index.html`。
- 验证：`npm run build`、`node tests/browser-property-inspector.cjs`、`node tests/browser-sidebar-width.cjs` 均通过。Chrome 实测窗口宽度 1024、1440、1920px 时，右栏约为 294、321、353px。未运行全量应用回归，本次改动限于布局和输入框内边距。

## 2026-12-02 · 组件栏移至右上角，楼层栏始终显示

- 变更：组件筛选、列表及编组操作移至右侧「属性与设置」上方，两块区域各自滚动。窄屏从底部「属性与设置」打开组件栏。左侧楼层栏在空工程、空间图、曲线图和流程图中均保留，只有空间图启用新增楼层、楼层列表及参考层开关。同步更新内置帮助和外部使用说明。
- 影响文件：`src/editor.html`、`src/editor.css`、`src/endfield-shell.css`、`src/ui-shell.js`、`src/app.js`、`src/floor-list.js`、`src/help/content.json`、`docs/使用说明.md`、`docs/使用说明.html`、`dist/index.html`、`tests/browser-component-list.cjs`、`tests/browser-sidebar-width.cjs`、`tests/browser-shared-toolbar.cjs`。
- 验证：`npm run build` 通过。`npm run manual` 遇到系统 Python 商店占位程序，改用 Codex 自带的 Python 执行 `tools/build-manual.py` 后生成两份说明。`node tests/verify-component-list.cjs`、`node tests/verify-floor-list.cjs`、`node tests/verify-property-inspector.cjs` 通过。Chrome 回归 `node tests/browser-component-list.cjs`、`node tests/browser-property-inspector.cjs`、`node tests/browser-sidebar-width.cjs`、`node tests/browser-shared-toolbar.cjs` 通过。首次并行执行 `npm test` 时双击改名断言失败，单独重跑通过该断言，随后在 `tests/verify-world-move.cjs` 中因旧 `plane` 工具按钮已移除而中断，其余用例未随整套命令执行。

## 2026-12-02 · 进一步收窄桌面右栏

- 变更：进一步缩小桌面右栏及其最大宽度，保留随窗口连续伸缩。窄栏中将 X、Y、Z 标记移到各输入框上方，保留三轴并排及数值宽度。
- 影响文件：`src/endfield-shell.css`、`tests/browser-property-inspector.cjs`、`dist/index.html`。
- 验证：`npm run build`、`node tests/browser-property-inspector.cjs`、`node tests/browser-sidebar-width.cjs` 均通过。Chrome 实测窗口宽度 1024、1440、1920px 时，属性面板约为 248、269、293px。另检查了右栏内部横向溢出、三轴输入和滚动。未运行全量应用回归，本次改动限于侧栏布局。

## 2026-12-02 · 取消属性与设置标签吸顶

- 变更：「组件属性」和「图稿设置」留在属性面板标题下方，滚动属性内容时与内容一起移出视野。切换标签后，从新内容顶部开始显示。
- 影响文件：`src/endfield-shell.css`、`src/help/content.json`、`tests/browser-property-inspector.cjs`、`dist/index.html`、`docs/使用说明.md`、`docs/使用说明.html`。
- 验证：`npm run build` 通过。使用 Codex 自带的 Python 执行 `tools/build-manual.py`，两份外部说明同步生成。`node tests/browser-property-inspector.cjs` 通过，覆盖 30 种窗口尺寸和主题组合中的标签滚动及切换。`git diff --check` 通过。本次仅调整标签的显示样式，未运行整套 `npm test`。

## 2026-12-02 · 微调右栏宽度并恢复三轴标签横排

- 变更：继续小幅收窄桌面右栏。X、Y、Z 色标恢复在各数值框左侧，以相同宽度垂直居中。窄栏收紧变换行内边距与三轴间距，保留三轴并排及数值输入空间。
- 影响文件：`src/endfield-shell.css`、`tests/browser-property-inspector.cjs`、`dist/index.html`。
- 验证：`npm run build`、`node tests/browser-property-inspector.cjs`、`node tests/browser-sidebar-width.cjs` 均通过。Chrome 实测窗口宽度 1024、1440、1920px 时，属性面板约为 242、256、273px。复核了 30 组尺寸和主题下的三轴对齐与输入宽度，并查看了 1440px 浅色截图。未运行全量应用回归，本次改动限于侧栏布局。

## 2026-12-02 · 更新空间视图的英文标签

- 变更：画布标题区的平面图英文标签改为 LAYOUT，立体图英文标签改为 BLOCKOUT。
- 影响文件：`src/ui-shell.js`、`tests/browser-ark-ui.cjs`、`dist/index.html`。
- 验证：`npm run build` 通过。使用 Playwright 在 Chrome 中打开离线网页，切换平面图、立面图、立体图并返回平面图，英文标签和按钮选中状态均通过。运行 `node tests/browser-ark-ui.cjs` 时，三个视图的标签断言通过，随后工具栏按钮数量断言失败（预期 9，实际 12）。未运行整套 `npm test`，本次仅调整显示文案。

## 2026-12-02 · 修复组件栏改名后输入框残留

- 变更：组件栏双击改名后，回车、Esc、Tab 或点击外部都会恢复列表行。提交原名、规范化后仍为原名、留空和取消均不新增撤销记录；提交新名称保留一次撤销。组件列表和楼层列表重建时清理对应的行内改名状态。
- 影响文件：`src/advanced-interactions.js`、`src/app.js`、`src/floor-list.js`、`tests/browser-component-names.cjs`、`dist/index.html`。
- 验证：新增 Chrome 断言在修复前复现 Esc 后输入框残留。修复后 `npm run build`、`node tests/browser-component-names.cjs` 和 `node --test tests/verify-component-names.cjs tests/verify-component-list.cjs tests/verify-floor-list.cjs` 均通过。全量 `npm test` 通过改名及列表相关用例，随后因 Blockout Actor 映射数量断言失败（预期 15，实际 7）；其后原定执行的几何缓存回归已单独通过（`node --test tests/verify-geometry-cache.cjs`）。

## 2026-12-02 · 移除楼层栏提示小字

- 变更：删除空工程、曲线图和流程图的楼层栏提示小字。楼层栏继续显示，控件在空间图中启用。
- 影响文件：`src/floor-list.js`。
- 验证：`node --check src/floor-list.js` 和 `git diff --check -- src/floor-list.js` 通过。两次 `npm run build` 均因构建清单引用的 `src/blockout-shapes.js` 缺失而中断。离线网页未重建，依赖新版构建的浏览器验证未运行。

## 2026-12-02 · 曲线图更名为节奏图，移除首页图卡说明

- 变更：新建入口、默认图稿名、视图栏、帮助与示例显示名统一使用“节奏图”。沿用原工程类型和示例下载路径，载入旧工程时保留用户命名。首页空间图、节奏图、流程图三张卡片移除标题下的说明小字。
- 影响文件：src/editor.html、src/endfield-shell.css、src/app.js、src/model.js、src/mcp-operations.js、src/help/content.json、README.md、docs/、data/曲线图示例.json、tools/make-qa.mjs、tools/package-release.py、tests/browser-toolbar.cjs、dist/index.html。
- 验证：两次 npm run build 均通过。npm run manual 遇到系统 Python 商店占位程序，改用随附 Python 执行 tools/build-manual.py，生成两份教程。node tests/verify-events.cjs 通过。Chrome 专项检查通过，覆盖两种新建入口、默认与自定义名称、旧工程图稿切换，以及 1440px 和 390px 首页的三张卡片。初次旧工程检查停在示例的首张空间图，改为从图稿列表选中目标后通过。未运行全量回归，本次仅调整命名与首页文案。

## 2026-12-02 · 重构编辑器启动页与工作台界面

- 变更：启动页提供空间图、节奏图和流程图三个图解入口，宽屏并列展示空间轴测图与两张小图，手机竖屏改为纵向排列。工具、视图切换、属性、帮助和导出使用统一的深浅色、切角、焦点与选中状态。帮助正文限制行宽，手机新建弹窗按行选择图稿，属性空状态提示下一步操作。
- 影响文件：`src/editor.html`、`src/editor.css`、`src/endfield-shell.css`、`src/app.js`、`docs/UI设计说明.md`、`tests/browser-ark-ui.cjs`、`dist/index.html`。浏览器回归按现有四组三轴字段和手机组件列表所在面板执行。
- 验证：最终 `npm run build`、全量 `npm test`、`node tests/browser-ark-ui.cjs`、`node tests/browser-ui-shell.cjs`、`node tests/browser-endfield-workbench.cjs`、`node tests/browser-shared-toolbar.cjs` 均通过。Chrome 检查覆盖深浅主题、桌面与手机、键盘与减少动效、实际绘制和撤销、PNG/SVG 下载；另用 Playwright 核对五种窗口尺寸的图解边界、加宽切角后的文字宽度和手机新建流程图。截图位于 `qa/endfield-ui/`。首次复建遇到并行建模模块缺件，早期产物的基本形体回归曾失败；模块就绪后重新构建并通过上述检查。未运行 Safari、Firefox 和手机真机测试，本次移动端使用 Chrome 触屏模拟。

## 2026-12-02 · 合并建模工具并分离几何尺寸与变换缩放

- 变更：原平面、建筑和立体入口合并为「建模」。P 创建盒体，C 创建圆柱体。两个视图共用同一种对象，按底面放置的盒体、圆柱和锥体初始高度为 100 cm。对照本机 Blockout Tools 1.52 的 15 个建模 Actor 接入对应工具和主要几何参数。圆柱和锥体以半径、高度建模，球体支持半球。门洞以 X 墙厚、Y 总宽、Z 总高以及侧框、上框厚度计算净开口。直梯、手动直梯和弧形楼梯分别支持其梯段、踏步间距、总高度和转角等参数。
- 变更：属性编辑器分为变换、几何和外观。显式缩放工具或倍率输入改变 Scale，R 和视图边角修改局部几何；旋转、非单位和负缩放下按实际局部轴计算尺寸和固定角点。按参数重新生成网格，保持单次操作撤销、JSON 往返、宿主开洞和导出。可准确还原的旧基本体网格迁移为参数，已有自由网格保留。盒体或圆柱首次进行开洞、切割时沿用原生轮廓编辑模型。
- 影响文件：src/model.js、src/geometry*.js、src/primitive-*.js、src/blockout-shapes.js、src/blockout-building-shapes.js、src/set-geometry.js、src/world-transform.js、src/interactions.js、src/grid-snapping.js、src/property-inspector.js、建模菜单及其交互源码、tools/build.mjs、tests/ 建模与变换回归、src/help/content.json、docs/使用说明、dist/index.html。
- 验证：npm run build、npm test 通过；使用随附 Python 执行 tools/build-manual.py 生成 8 节教程。node tests/browser-tool-groups.cjs、node tests/browser-primitives.cjs、node tests/browser-ellipse-placement.cjs、node tests/browser-orthographic-size.cjs、node tests/browser-solid-transform.cjs、node tests/browser-property-inspector.cjs 通过。覆盖桌面/窄屏/触屏菜单、实际拖拽、属性编辑、三视图和撤销，以及 PNG/SVG/OBJ/FBX 实际下载。新增回归检查镜像与倾斜下固定角点、半径与倍率独立、15 个 Actor 映射、门洞和弧形楼梯数值、旧工程迁移。UE 编辑器内实例化和往返导入未运行，本次交付为 LDTK 的离线建模与编辑功能。

## 2026-12-02 · 移除属性与设置标题下方的横线

- 变更：属性与设置标题和下方标签页之间仅以留白分隔，组件选中时也沿用相同样式。
- 影响文件：`src/editor.css`、`src/endfield-shell.css`、`docs/UI设计说明.md`、`dist/index.html`。
- 验证：`npm run build` 通过。Playwright 在 Chrome 中检查桌面和手机宽度、深浅主题及两个属性标签页共八种组合，标题底边均为 0px。修改文件通过 `git diff --check`。未运行全量 `npm test`，本次只调整标题样式。

## 2026-12-02 · 按用途重排建模菜单

- 变更：在同一个建模菜单中，将 20 个工具依次排为基本形体、建筑构件、斜坡与转角、楼梯与爬梯、自定义轮廓。盒体和圆柱体排在开头，门窗相邻，各类楼梯集中显示。方向键和 Home/End 遵循显示顺序，焦点超出菜单可见区时自动滚动。
- 影响文件：src/editor.html、src/endfield-shell.css、src/ui-shell.js、tests/browser-tool-groups.cjs、dist/index.html。
- 验证：npm run build、node tests/browser-tool-groups.cjs、node tests/browser-primitives.cjs 均通过。Chrome 检查了 28 种菜单布局组合、鼠标/键盘/触屏选择、形体放置和导出。npm test 全量模型回归未运行，本次只调整菜单排列与焦点滚动。

## 2026-12-02 · 固定侧栏标题、独立楼层设置与可调分栏

- 变更：左栏只有楼层列表滚动，工程、工具、楼层标题及参考开关保持原位。右侧组件列表与属性内容各自滚动，组件标题、属性标题和标签固定。上下栏默认按组件栏占 40% 分配高度，切换内容时分割线保持原位；可上下拖动，也可聚焦后用方向键微调，浏览器记住比例。
- 变更：收紧“属性与设置”下方间距。所有图稿及空工程均按“组件属性 / 楼层设置 / 图稿设置”排列，楼层设置在空间图中可用，集中管理当前楼层的名称、基准高度、默认颜色和新增、复制、删除操作。属性标签与三视图按钮共用滑块过渡，减少动态效果时直接切换。
- 影响文件：src/editor.html、src/editor.css、src/endfield-shell.css、src/app.js、src/ui-shell.js、src/floor-list.js、src/component-list.js、src/help/content.json，相关 tests/browser-*.cjs、docs/使用说明.md、docs/使用说明.html、dist/index.html。
- 验证：npm run build、npm test 通过。Chrome 回归 node tests/browser-sidebar-width.cjs、node tests/browser-floor-list.cjs、node tests/browser-component-list.cjs、node tests/browser-property-inspector.cjs、node tests/browser-floor-colors.cjs、node tests/browser-shared-toolbar.cjs 通过；覆盖滑块对齐、固定标题、分割线拖动/键盘调整及刷新恢复、三标签在各图稿的可用状态、楼层编辑、长列表排序和窄屏布局。npm run manual 的系统 Python 入口不可用，改用随附 Python 执行 tools/build-manual.py，已生成两份外部教程。发布归档未运行，本次交付本地离线网页。

## 2026-12-02 · 禁用立体图画布的右键菜单

- 变更：立体图画布右键单击时屏蔽浏览器菜单和编辑菜单。保留右键拖动转头、配合方向键漫游、滚轮调速和右键取消创建；平面图、立面图与组件列表沿用原有菜单。同步内置帮助和外部使用说明。
- 影响文件：`src/app.js`、`src/camera-navigation.js`、`src/help/content.json`、`tests/verify-camera-navigation.cjs`、`tests/browser-camera-navigation.cjs`、`dist/index.html`、`docs/使用说明.md`、`docs/使用说明.html`。
- 验证：`npm run build` 通过；`npm run manual` 的系统 Python 为商店占位入口，改用随附 Python 执行 `python -X utf8 tools/build-manual.py` 成功。`node tests/verify-camera-navigation.cjs`、`node tests/browser-camera-navigation.cjs`（真实 Chrome）及 `node tests/verify-primitives.cjs` 均通过，覆盖右键松开前后触发菜单事件、相机操作、其他空间视图的菜单与取消创建。`npm test` 通过前四组后停在 `tests/verify-v10.cjs:22` 的组件重命名输入框断言，其后未单独执行的套件未运行。

## 2026-12-02 · 深色编辑器采用冷炭灰配色

- 变更：深色命令栏、侧栏、工具栏和输入区域按明度分层，视图及属性标签的选中滑块采用石板灰配浅色文字，帮助和预览栏的辅助文字与悬停底色同步调整。系统深色与手动切换使用同一组颜色。
- 影响文件：`src/endfield-shell.css`、`src/editor.css`、`dist/index.html`。
- 验证：`npm run build`、`node tests/browser-ark-ui.cjs` 通过，覆盖 14 组窗口和主题组合、文字对比度与键盘焦点。另用 Chrome / Playwright 核对系统深色、手动浅色和手动深色下命令栏、侧栏、工具栏、输入框、标签滑块和文字的计算颜色，截图位于 `qa/endfield-ui/charcoal-workbench.png`。未运行全量 `npm test`，本次仅调整界面配色。

## 2026-12-02 · 空间白模默认使用中性灰和纯黑细边

- 变更：新建空间图的初始平面、普通新增楼层及空间实体统一使用中性灰 #B0B0B0；新建实体的边线为纯黑 #000000，宽度为 1。界面和 MCP 新增空楼层时立即提供默认填充色。手动设置楼层颜色后，后续新建实体使用该填充色；复制楼层继承源楼层设置，加载旧工程保留已保存的外观。
- 影响文件：src/model.js、src/creation-colors.js、src/app.js、src/mcp-operations.js、src/help/content.json、tests/verify-v9.cjs、tests/browser-floor-colors.cjs、dist/index.html、docs/使用说明.md、docs/使用说明.html。
- 验证：npm run build、最终构建的 npm test、npm run test:mcp 和 node tests/browser-floor-colors.cjs 均通过。模型回归检查 30 层默认配色和旧工程自定义边线，Chrome 实测六种绘图工具、楼层改色、撤销和重载。首次全量回归的双击改名时序断言未通过，最终完整重跑通过。使用随附 Python 执行 tools/build-manual.py 已同步两份教程。发布归档未运行，本次交付本地网页。


## 2026-12-02 · 按 UE 参考截图统一日夜主题中的深色区域

- 变更：从用户提供的 UE 截图采样中性灰。夜间底面、面板、工具按钮和输入框分别使用 #1A1A1A、#242424、#383838 和 #0F0F0F。日间顶栏、空间图入口、画布底栏、帮助手册标题和导出预览栏统一使用 #242424，选中标签使用 #383838。
- 影响文件：`src/endfield-shell.css`、`dist/index.html`。
- 验证：`npm run build`、`node tests/browser-ark-ui.cjs` 通过。另用 Chrome / Playwright 比对系统深色与手动切换日夜主题时的实际背景色，覆盖顶栏、启动入口、工具区、属性输入框、标签滑块、帮助和导出。双主题截图位于 `qa/endfield-ui/ue-reference-light.png` 和 `qa/endfield-ui/ue-reference-dark.png`。未运行全量 `npm test`，本次仅调整样式配色。

## 2026-12-02 · 修复窄侧栏的工程图稿标题换行

- 变更：紧凑布局下，英文标签与中文标题可以分行排列，「工程图稿」四字保持在同一行，右侧继续显示图稿数和新增按钮。
- 影响文件：`src/endfield-shell.css`、`tests/browser-sidebar-width.cjs`、`dist/index.html`。
- 验证：`npm run build` 通过。独立运行 Chrome / Playwright 对照检查，在 1024×768 恢复旧样式时中文占四行，修复后在 1024×768、991×600、1440×900、1440×1000、320×568、844×390 均为一行，与右侧操作区无重叠。`node tests/browser-sidebar-width.cjs` 在第 59 行等待 End 键将列表滚至底部时超时，综合回归未通过。未运行全量模型回归，本次仅调整标题样式。

## 2026-12-02 · 属性面板的数值均可横向拖动

- 变更：组件几何、外观、流程图、曲线、楼层及图稿设置中的数字可拖动标签或未聚焦的输入框调节。数量和网格精度保持整数，小范围参数降低拖动速度。支持 Shift 精调、多选保留差值、松开一次撤销和 Esc 取消。圆柱、锥体和球体的网格精度支持输入或拖动 1–4。
- 影响文件：`src/property-inspector.js`、`src/app.js`、`src/editor.css`、`src/help/content.json`、`tests/browser-property-scrub.cjs`、`dist/index.html` 和 `docs/使用说明.*`。
- 验证：`npm run build`、`npm test`、`python -X utf8 tools/build-manual.py` 通过；Chrome 的 `browser-property-scrub.cjs`、`browser-number-entry.cjs`、`browser-property-inspector.cjs`、`browser-primitives.cjs` 通过。额外的 `browser-property-clipboard.cjs` 首次加载未找到编辑器，重跑通过复制、粘贴和精调操作后，在 XYZ 悬停行要求 8px 内边距的断言处失败。单独在 Chrome 中移除本次新增样式前后测得相同边距（左侧 0px，右侧约 0.016px）。

## 2026-12-02 · 产品版本更新为 v1.3

- 变更：网页标题、页首版本标识及新工程默认保存文件名更新为 v1.3，npm 包版本更新为 1.3.0。
- 影响文件：`package.json`、`package-lock.json`、`src/editor.html`、`src/project-saving.js`、`dist/index.html`、界面设计说明、项目上下文和浏览器版本断言。
- 验证：`npm run build` 通过；Node/jsdom 核对离线网页标题、版本标识、建议文件名及包和锁文件版本通过；`node tests/browser-project-saving.cjs` 通过。完整 `npm test` 未运行，本次仅调整产品版本标识与默认文件名。

## 2026-12-02 · GitHub Pages 改从 main 部署

- 变更：推送到 `main` 时自动发布已构建的 `dist/`，同时支持在 Actions 中手动触发。
- 影响文件：`.github/workflows/deploy.yml`、`README.md`、`logs/CHANGELOG.md`。
- 验证：使用 Python/PyYAML 解析工作流，确认 `main` 推送触发、手动触发、发布步骤与 `dist/index.html` 入口，核对 README 分支说明。未运行应用构建和回归，本次只调整部署触发分支。

## 2026-12-04 · 布尔工具组新增并集

- 变更：左侧“数学”更名为“布尔”。选中至少两个可见且未锁定的实体，点击“并集”后成为一个可继续编辑的集合实体，继承图稿对象顺序中首个参与实体的楼层和外观。三维重叠体积仅保留一份，共享接触面移除，分离部分保留原位，附属空洞按实际材料参与。一次撤销或重做覆盖整次合并。
- 影响文件：`src/editor.html`、`src/app.js`、`src/set-tools.js`、`src/set-geometry.js`、`src/blockout-building-shapes.js`、`src/curved-geometry.js`、工具提示和帮助、`dist/index.html`、外部使用说明，以及集合运算和工具菜单回归。
- 验证：`npm run build`、`npm test`、`node tests/browser-sets.cjs`、`node tests/browser-tool-groups.cjs` 通过。核对并集体积和外表面积，覆盖重合、包含、贴面、贴边、分离、多体重叠及局部填孔。另用最终离线网页核对 14 类建模组件与自身副本的并集、两种精度的相交球体、三视图跨楼层合并及 JSON 重载。系统 python 入口不可用，已用运行时自带 Python 执行 `-X utf8 tools/build-manual.py` 生成同步教程。

## 2026-12-04 · 调整中等高度桌面侧栏的绘图工具间距

- 变更：桌面窗口宽度至少 991px、高度大于 700px 且不超过 900px 时，“绘图工具”标题与首排工具按钮的间距由 0.25rem 增至 0.75rem。
- 影响文件：`src/endfield-shell.css`、`dist/index.html`。
- 验证：`npm run build` 通过。使用 Playwright 驱动本机 Chrome 打开构建产物，在 1024×768、1366×768、1440×900 实测间距均为 13.2px，在 1440×1000、1024×700、390×844 分别为 14.3px、4.4px、4.4px，六种尺寸的楼层列表可见高度均至少 44px。未运行全量回归，本次只调整标题间距。

## 2026-12-04 · 自定义轮廓新增可编辑样条线

- 变更：空间平面图的“建模 → 自定义轮廓”新增样条线。左键逐点绘制，至少两点后按 Enter 生成穿过各点的平滑开放曲线。选中后可拖动节点和切线控制柄，点击任意相邻节点间的菱形加号可在保持原曲形的同时插点。线宽支持 0.5–20，节点、控制柄和线宽随工程保存，创建与编辑均支持撤销和重做。
- 影响文件：src/spline-geometry.js、src/spline-tool.js、src/model.js、src/render.js、src/app.js、src/interactions.js、src/advanced-interactions.js、src/world-transform.js、src/editor.html、src/usage-help.js、src/help/content.json、tools/build.mjs、tests/browser-spline.cjs、tests/browser-tool-groups.cjs、dist/index.html、docs/使用说明.md 和 docs/使用说明.html。
- 验证：npm run build、npm test、node tests/browser-spline.cjs、node tests/browser-tool-groups.cjs 和 git diff --check 均通过。真实 Chrome 验证了绘制、取消、拖柄、移点、保持曲形插点、撤销重做、线宽、JSON 重载、三视图切换及 SVG 输出不含编辑手柄。npm run manual 遇到系统 Python 占位入口，随后用随附 Python 执行 tools/build-manual.py 成功同步手册。未运行样条线 PNG 文件下载专项，本次未修改下载流程。

## 2026-12-04 · 保留可选黄绿色箭头，默认使用系统光标

- 变更：网页内嵌黄绿色黑边箭头，点击热点位于箭尖。默认使用系统光标；在页面根元素设置 `data-cursor-style="lime"` 可启用。画布结束工具操作时恢复当前配置的箭头。
- 影响文件：`src/editor.css`、`src/app.js`、`src/interactions.js`、`src/advanced-interactions.js`、`src/floor-list.js`、`dist/index.html`。
- 验证：`npm run build` 成功，`npm test` 通过。最终离线网页经 Playwright 驱动 Chrome 检查，首次打开和刷新均使用系统光标，临时启用后 28×32 指针资源可解码，热点为 (2, 2)。已检查按钮、立体画布、平面视图的平移、绘图和文字工具，以及 Esc 恢复箭头。其他浏览器未运行，本次使用本机 Chrome 验证。

## 2026-12-04 · 道路和河流样条线宽度与菜单图标

- 变更：样条线宽度范围扩大到 0.5–10,000 个图稿单位，属性面板与工程校验共用上限。宽线可从笔画覆盖区域选中，聚焦所选和完整图稿导出计入笔画半宽。自定义轮廓菜单采用双空心端点的 S 形样条线图标，与多边形和自由图形共用尺寸、描边和文字间距。
- 影响文件：src/model.js、src/app.js、src/render.js、src/render-features.js、src/ui-features.js、src/editor.html、src/help/content.json、docs/使用说明.md、docs/使用说明.html、dist/index.html、tests/browser-spline.cjs。
- 验证：npm run build、npm test、node tests/browser-spline.cjs、node tests/browser-tool-groups.cjs 和 git diff --check 均通过。使用随附 Python 执行 tools/build-manual.py 同步手册。真实 Chrome 验证 10,000 上限输入与撤销、宽 800 的曲线边缘命中和 JSON 重载、实际 SVG/PNG 下载与输出边界，并比对三枚图标的尺寸和描边，查看了普通态和选中态菜单截图。

