## Bézier 曲线几何构造与可视化说明

本文基于 `BezierShow.html` 的可视化实现，图像来自页面自动截图（见 `images/` 目录）。

### 一、Bézier 基本概念
- **控制点**：决定曲线形状的点，记为 `P0..Pn`。
- **线性插值**：两点 `A,B` 之间的插值 `Lerp(A,B,t) = (1-t)A + tB`。
- **de Casteljau 算法**：通过逐层线性插值计算曲线上某个 `t` 的点 `B(t)`。

### 二、一次（线性）Bézier
一次 Bézier 即线段，曲线等于 `P0` 与 `P1` 的连线。

![一次](images/linear_t05.png)

### 三、二次 Bézier（3 个控制点）
- 第 1 层：`A(t)=Lerp(P0,P1,t)`，`B(t)=Lerp(P1,P2,t)`
- 第 2 层：`B(t)=Lerp(A,B,t)` 为曲线上点

![二次](images/quadratic_t05.png)

### 四、三次 Bézier（4 个控制点）
重复插值 3 层：
1. `A0=Lerp(P0,P1,t)`，`A1=Lerp(P1,P2,t)`，`A2=Lerp(P2,P3,t)`
2. `B0=Lerp(A0,A1,t)`，`B1=Lerp(A1,A2,t)`
3. `B(t)=Lerp(B0,B1,t)`

![三次](images/cubic_t05.png)

### 五、四次、五次 Bézier（更高阶）
同理，层数增加，最终通过最上一层线性插值得到 `B(t)`。

![四次](images/quartic_t05.png)

![五次](images/quintic_t05.png)

### 六、复合曲线（多段三次拼接）
将多段三次 Bézier 按端点相接可构成复合曲线。本文示例中三段连续相接，并按全局 `t` 分段着色。

![复合](images/cubic_chain_t05.png)

### 七、视觉约定
- 控制点：橙色空心圆。
- 插值点（按层）：
  - 第 1 层：蓝色实心圆与蓝色虚线；
  - 第 2 层：紫色实心方形与紫色虚线；
  - 第 3 层：橙色实心三角形与橙色虚线；
  - 第 4 层：深橙色实心菱形与深橙色虚线；
  - 第 5 层：青色实心五边形与青色虚线；
- `B(t)`：红色五角星。

### 八、动手实验
打开 `BezierShow.html`，拖动顶部滑块改变 `t`，或双击任一面板进入放大模式（支持滚轮/按钮缩放与本地 t 调整）。

---

### 附：如何自动生成本文所用截图

1) 安装依赖（已提供 `package.json`，只需安装）：
```bash
npm i
```

2) 运行脚本生成图片到 `images/`：
```bash
npm run screenshots
```
