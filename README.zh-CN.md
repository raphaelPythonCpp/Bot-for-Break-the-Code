<div align="center">

[Français](README.md) · [English](README.en.md) · **中文**

# Bot for Break the Code

**推理桌游，配有能破解密码的机器人**

<a href="https://bot-for-break-the-code.pages.dev"><img src="images/jouer-zh.svg" width="209" height="60" alt="在线游玩"></a>

无需安装（加载约 1 MB）· 电脑、平板或手机 · 2 至 4 人 · 中文、英文、法文

<!-- 照片和视频将添加在此处 -->

</div>

*网页版和终端版的桌游 Break the Code，机器人用 C++ 编写。非官方爱好者项目。*

---

## 游戏简介

20 张数字牌，数字从 0 到 9，分黑、白两色（两张 5 是绿色）。每人拿 5 张（4 人时 4 张），按从小到大排好，不让别人看到。桌上放着 6 张问题卡：轮到自己时选一张提问，其他人回答，大家据此推理。2 人时目标是猜出对手的牌，3 或 4 人时则是猜出扣在中央的牌。

官方规则（没有中文版）：[英文版](https://iellogames.com/wp-content/uploads/2019/08/Break-the-Code_Rulebook_EN_Light.pdf)（PDF，10.4 MB）· [法文版](https://iello.fr/wp-content/uploads/2019/08/BTC_rulebook_FR.pdf)（PDF，10.5 MB）

## 功能

- **对局**：真人之间、对战机器人，或两者混合。
- **有没有实体桌游都能玩**：由网页发牌和管理问题卡，或者配合真实的桌游进行记录和推理。
- **推理**：每次回答后，各机器人先排除与回答矛盾的手牌，再排除与已确定的牌冲突的手牌。另有一位不知道任何手牌的旁观者做同样的推理。
- **模拟**：机器人之间最多模拟一百万局，并给出排名。
- **选择语言**：网站提供中文（简体）、英文（英式）和法文，规则按所选语言显示（出版社未提供中文规则，因此网站提供自己写的简介）。

猜牌由玩家之间进行，程序不做判定。当机器人和旁观者都推出全部手牌时，对局结束。

## 机器人

三种选问题的方式：

| 机器人 | 选择的问题 |
|---|---|
| 随机 | 在 6 张卡中随机选一张 |
| 期望 | 平均而言剩下的可能手牌最少的问题 |
| 熵 | 平均而言带来信息最多的问题 |

机器人推出全部手牌时的平均回合数（同桌机器人用同一种方式，每格模拟 100,000 局）：

| 人数 | 随机 | 期望 | 熵 |
|:-:|:-:|:-:|:-:|
| 2 | 15.9 | 9.6 | 9.6 |
| 3 | 11.6 | 7.2 | 7.2 |
| 4 | 7.9 | 4.9 | 4.9 |

只统计成功推出的对局，占全部对局的 99.7% 以上。

## 终端版（Windows）

[`breakthecode_complet.exe`](Version%20Terminal/breakthecode_complet.exe)（下载 2.9 MB，占用空间相同，无需安装）可在
64 位电脑上直接运行。程序界面为法文（问题文字为英文），按 **4 人** 编译：如需 2 或 3 人，请修改
[`main.h`](Version%20Terminal/main.h) 中的 `nbJoueurs`，并在 `Version Terminal` 文件夹中重新编译：

```
g++ -std=c++17 -O2 -static main.cpp jeu.cpp bot.cpp input.cpp questions.cpp -o breakthecode_complet
```

## 网页版

网页直接使用同一套 C++ 代码（未作修改），用 [Emscripten](https://emscripten.org/) 编译为 WebAssembly。全部内容都在一个
2.1 MB 的文件 [`index.html`](Version%20Web/index.html) 中，离线也能打开。

```
python3 "Version Web/src/construire.py"
```

## 仓库内容

| 文件夹 | 内容 |
|---|---|
| `Version Terminal/` | C++ 编写的游戏和机器人，Windows 程序 |
| `Version Web/src/` | 网页界面以及与 C++ 代码的连接 |
| `Version Web/index.html` | 可直接使用的网站 |
| `images/` | README 中的按钮 |

## Vibe Coding

- **模型与时间**：由 Raphaël Garivier 使用 Claude Sonnet 5.6 (High) 以 vibe coding 方式制作（2026 年 12 月至 2027 年 1 月）。
- **AI 生成的部分**：网页版（设计方案、界面、与 C++ 代码的连接、翻译、中文规则简介），以及本 README 及其译文。
- **Raphaël 本人完成的部分**：`Version Terminal/` 中的 C++ 游戏（规则、推理、机器人、模拟、终端版；只有隐藏手牌的显示部分主要借助 AI 编写），以及网页版的创意、选择和修改要求。

---

*Break the Code* 是 Ryohei Kurahashi 设计、IELLO 出版的桌游，其名称是出版社的商标。本个人项目并非官方作品，与设计者和出版社均无关联。字体：Roboto（Apache 2.0）和 Courier Prime（SIL OFL）。
