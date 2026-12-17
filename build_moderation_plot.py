# -*- coding: utf-8 -*-
"""Draw the moderation (conditional slope) figure from the Stata results."""
from pathlib import Path
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
import numpy as np

BASE = Path(__file__).resolve().parent


def read_kv(path):
    values = {}
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        parts = line.split()
        if len(parts) >= 2:
            values[parts[0]] = float(parts[1])
    return values


coef = read_kv(BASE / "moderation_results.txt")
pct = read_kv(BASE / "moderation_percentiles.txt")

b_level = coef["b_level_c"]
b_inter = coef["b_inter"]
var_level = coef["var_level_c"]
var_inter = coef["var_inter"]
cov_level_inter = coef["cov_level_inter"]
p25 = pct["p25"]
p75 = pct["p75"]

# Conditional slope and its variance at a given resilience value.
def slope_and_var(moderator):
    slope = b_level + b_inter * moderator
    variance = var_level + 2 * moderator * cov_level_inter + moderator * moderator * var_inter
    return slope, variance


slope_low, var_low = slope_and_var(p25)
slope_high, var_high = slope_and_var(p75)

x_max = 5.5
x = np.linspace(0, x_max, 240)
y_low = slope_low * x
y_high = slope_high * x
z = 1.96
ci_low_low = y_low - z * x * np.sqrt(var_low)
ci_low_high = y_low + z * x * np.sqrt(var_low)
ci_high_low = y_high - z * x * np.sqrt(var_high)
ci_high_high = y_high + z * x * np.sqrt(var_high)

BLUE = "#2a6f99"
TEAL = "#1b8a7a"
INK = "#17324d"
MUTED = "#5b6b7c"

font_path = r"C:\Windows\Fonts\msyh.ttc"
if os.path.exists(font_path):
    font_manager.fontManager.addfont(font_path)
    plt.rcParams["font.family"] = "Microsoft YaHei"
else:
    plt.rcParams["font.family"] = ["SimHei", "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False

fig, ax = plt.subplots(figsize=(9.4, 5.4), dpi=200)
fig.patch.set_facecolor("white")
ax.set_facecolor("white")

ax.fill_between(x, ci_low_low, ci_low_high, color=BLUE, alpha=0.12, linewidth=0)
ax.fill_between(x, ci_high_low, ci_high_high, color=TEAL, alpha=0.12, linewidth=0)
ax.plot(x, y_low, color=BLUE, linewidth=2.2, label="低韧性（P25）")
ax.plot(x, y_high, color=TEAL, linewidth=2.2, label="高韧性（P75）")

ax.set_xlim(0, x_max)
ax.set_ylim(0, 1.9)
ax.set_xticks(np.arange(0, 6, 1))
ax.set_yticks(np.arange(0, 2.0, 0.5))
ax.grid(axis="y", color="#e3e8ef", linewidth=0.9)
ax.set_axisbelow(True)

for spine in ["top", "right"]:
    ax.spines[spine].set_visible(False)
for spine in ["left", "bottom"]:
    ax.spines[spine].set_color("#9aa8b6")
ax.tick_params(axis="both", labelsize=10, colors="#344054")

ax.set_xlabel("人工智能发展水平（中心化）", fontsize=11, color=INK, labelpad=8, fontweight="bold")
ax.set_ylabel("城市创新产出变化量（相对 X=0）", fontsize=10.5, color=INK, labelpad=10)

fig.text(0.075, 0.945, "不同经济韧性下的条件斜率", fontsize=17, color=INK, fontweight="bold")
fig.text(0.075, 0.905, "人工智能发展水平对城市创新产出的条件效应", fontsize=10, color=MUTED)

ax.legend(
    loc="upper center",
    bbox_to_anchor=(0.5, -0.19),
    ncol=2,
    frameon=False,
    fontsize=10,
    handlelength=2.4,
    columnspacing=3.2,
    labelcolor=INK,
)
fig.text(
    0.075,
    0.035,
    "交互项 0.009*；阴影为斜率对应的 95% 置信区间",
    fontsize=9.5,
    color=MUTED,
)

fig.subplots_adjust(left=0.105, right=0.975, top=0.83, bottom=0.28)
fig.savefig(BASE / "report-figure2-moderation.png", dpi=200, facecolor="white")
plt.close(fig)

print(
    "p25=%.6f p75=%.6f slope_low=%.6f slope_high=%.6f diff=%.6f"
    % (p25, p75, slope_low, slope_high, slope_high - slope_low)
)
