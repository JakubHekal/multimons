# -*- coding: utf-8 -*-
"""Generate small retro-style plots for visual questions -> assets/plots/*.png.
Deterministic (fixed seeds). Needs matplotlib. Run: python tools/make_plots.py
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "plots")
os.makedirs(OUT, exist_ok=True)

INK = "#3a2f28"
PAPER = "#fff6e0"
CORAL = "#e8836f"
TEAL = "#4fa79b"
GOLD = "#d9a441"
PLUM = "#8b6bb1"
GREEN = "#7aa860"

plt.rcParams.update({
    "font.family": "DejaVu Sans",
    "font.size": 10,
    "axes.titlesize": 12,
    "axes.labelsize": 10.5,
    "text.color": INK,
    "axes.labelcolor": INK,
    "axes.edgecolor": INK,
    "xtick.color": INK,
    "ytick.color": INK,
    "axes.linewidth": 1.6,
    "figure.facecolor": PAPER,
    "axes.facecolor": PAPER,
    "savefig.facecolor": PAPER,
})


def new(figsize=(4.0, 2.55)):
    fig, ax = plt.subplots(figsize=figsize, dpi=100)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.tick_params(length=2)
    fig.tight_layout(pad=0.6)
    return fig, ax


def save(fig, name):
    path = os.path.join(OUT, name)
    # re-run layout AFTER titles/labels exist, otherwise the title gets clipped off the top
    fig.tight_layout(pad=0.5)
    fig.savefig(path, dpi=100)
    plt.close(fig)
    print("wrote", name)


# 1. korelacka — silná negativní lineární korelace
rng = np.random.default_rng(7)
x = np.linspace(1, 10, 18)
y = 14 - 1.15 * x + rng.normal(0, 0.6, size=x.size)
fig, ax = new()
ax.scatter(x, y, s=26, color=CORAL, edgecolors=INK, linewidths=0.9, zorder=3)
ax.set_xlabel("x")
ax.set_ylabel("y")
ax.set_title("x vs y")
save(fig, "korelacka_corr.png")

# 2. standardak — krabicový graf s odlehlou hodnotou
rng = np.random.default_rng(11)
base = rng.normal(50, 6, size=40)
data = np.concatenate([base, [112]])
fig, ax = new()
bp = ax.boxplot([data], orientation="vertical", widths=0.45, patch_artist=True,
                boxprops=dict(facecolor=TEAL, edgecolor=INK, linewidth=1.6),
                medianprops=dict(color=INK, linewidth=2),
                whiskerprops=dict(color=INK, linewidth=1.5),
                capprops=dict(color=INK, linewidth=1.5),
                flierprops=dict(marker="o", markerfacecolor=CORAL, markeredgecolor=INK, markersize=7))
ax.set_xticks([1])
ax.set_xticklabels(["hodnoty"])
ax.set_ylabel("body")
ax.set_title("Rozdělení bodů")
save(fig, "standardak_outlier.png")

# 3. manovalek — tři dobře oddělené skupiny
rng = np.random.default_rng(3)
A = rng.normal(20, 2.5, 30)
B = rng.normal(50, 2.5, 30)
C = rng.normal(80, 2.5, 30)
fig, ax = new()
bp = ax.boxplot([A, B, C], widths=0.5, patch_artist=True,
                medianprops=dict(color=INK, linewidth=2),
                whiskerprops=dict(color=INK, linewidth=1.5),
                capprops=dict(color=INK, linewidth=1.5))
for patch, col in zip(bp["boxes"], [TEAL, GOLD, CORAL]):
    patch.set_facecolor(col)
    patch.set_edgecolor(INK)
    patch.set_linewidth(1.6)
ax.set_xticks([1, 2, 3])
ax.set_xticklabels(["A", "B", "C"])
ax.set_ylabel("naměřená hodnota")
ax.set_title("Skupiny A, B, C")
save(fig, "manovalek_box.png")

# 4. pcardo — scree plot, Kaiser > 1
eig = [4.2, 2.1, 0.9, 0.5, 0.3, 0.2]
fig, ax = new()
ax.bar(range(1, 7), eig, color=TEAL, edgecolor=INK, linewidth=1.4, width=0.62)
ax.axhline(1.0, color=CORAL, linestyle="--", linewidth=1.6)
ax.text(6.35, 1.05, "hranice 1", color=CORAL, ha="right", fontsize=8)
ax.set_xticks(range(1, 7))
ax.set_xlabel("komponenta")
ax.set_ylabel("vlastní číslo")
ax.set_title("Scree plot")
save(fig, "pcardo_scree.png")

# 5. kmeansk — elbow plot
ks = [1, 2, 3, 4, 5, 6]
wcss = [100, 62, 28, 24, 21, 19]
fig, ax = new()
ax.plot(ks, wcss, marker="o", color=PLUM, linewidth=1.8, markersize=6,
        markerfacecolor=GOLD, markeredgecolor=INK)
ax.set_xticks(ks)
ax.set_xlabel("počet shluků k")
ax.set_ylabel("WCSS (součet čtverců)")
ax.set_title("Metoda lokte")
save(fig, "kmeansk_elbow.png")

# 6. shlukosaur — ručně kreslený dendrogram
# listy 0..5 v pořadí; merge: (0,1)@1, (2,3)@1.5, (4,5)@2, ((01),(23))@3.2, (vše)@6
leaf_x = {0: 1, 1: 2, 2: 3.5, 3: 4.5, 4: 6, 5: 7}
fig, ax = new(figsize=(4.4, 2.9))
ax.plot([1, 1], [0, 1], color=INK, lw=1.6)
ax.plot([2, 2], [0, 1], color=INK, lw=1.6)
ax.plot([1, 2], [1, 1], color=INK, lw=1.6)
ax.plot([3.5, 3.5], [0, 1.5], color=INK, lw=1.6)
ax.plot([4.5, 4.5], [0, 1.5], color=INK, lw=1.6)
ax.plot([3.5, 4.5], [1.5, 1.5], color=INK, lw=1.6)
ax.plot([1.5, 1.5], [1, 3.2], color=INK, lw=1.6)
ax.plot([4.0, 4.0], [1.5, 3.2], color=INK, lw=1.6)
ax.plot([1.5, 4.0], [3.2, 3.2], color=INK, lw=1.6)
ax.plot([6, 6], [0, 2], color=INK, lw=1.6)
ax.plot([7, 7], [0, 2], color=INK, lw=1.6)
ax.plot([6, 7], [2, 2], color=INK, lw=1.6)
ax.plot([2.75, 2.75], [3.2, 6], color=INK, lw=1.6)
ax.plot([6.5, 6.5], [2, 6], color=INK, lw=1.6)
ax.plot([2.75, 6.5], [6, 6], color=INK, lw=1.6)
ax.axhline(4, color=CORAL, linestyle="--", linewidth=1.4)
ax.set_xticks(list(leaf_x.values()))
ax.set_xticklabels(["a", "b", "c", "d", "e", "f"])
ax.set_xlim(0.3, 7.7)
ax.set_ylim(0, 6.8)
ax.set_yticks([0, 2, 4, 6])
ax.set_ylabel("vzdálenost")
ax.set_title("Dendrogram")
save(fig, "shlukosaur_dendro.png")

# 7. eigenvalor — biplot (šipky proměnných)
fig, ax = new()
ax.axhline(0, color=INK, lw=1.0)
ax.axvline(0, color=INK, lw=1.0)
vecs = {"x1": (2.1, 0.3, CORAL), "x2": (0.2, 1.15, TEAL), "x3": (-0.45, 0.65, PLUM)}
for name, (vx, vy, col) in vecs.items():
    ax.annotate("", xy=(vx, vy), xytext=(0, 0),
                arrowprops=dict(arrowstyle="-|>", color=col, lw=2.4))
    ax.text(vx * 1.08 + 0.05, vy * 1.08 + 0.06, name, color=INK, fontsize=10, fontweight="bold")
ax.set_xlim(-2.4, 2.6)
ax.set_ylim(-1.4, 1.6)
ax.set_xlabel("PC1")
ax.set_ylabel("PC2")
ax.set_title("Biplot")
save(fig, "eigenvalor_biplot.png")

# 8. nulohlav — heatmapa chybějících hodnot
rng = np.random.default_rng(5)
missing = (rng.random((8, 5)) < 0.08).astype(int)
missing[:, 1] = 1  # sloupec B chybí v 6 z 8 řádků
missing[2, 1] = 0
missing[6, 1] = 0
fig, ax = new(figsize=(4.2, 2.9))
ax.imshow(1 - missing, cmap=matplotlib.colors.ListedColormap(["#3a2f28", "#f3e2c3"]), aspect="auto")
ax.set_xticks(range(5))
ax.set_xticklabels(["A", "B", "C", "D", "E"])
ax.set_yticks(range(8))
ax.set_yticklabels([str(i + 1) for i in range(8)])
ax.set_xlabel("sloupec")
ax.set_ylabel("řádek")
ax.set_title("Chybějící hodnoty (tmavá = chybí)")
for s in ax.spines.values():
    s.set_visible(True)
save(fig, "nulohlav_missing.png")

# 9. tsnezka — t-SNE s 3 ostrůvky
rng = np.random.default_rng(21)
centers = [(-6, 4), (5, 5), (0, -5)]
fig, ax = new()
for (cx, cy), col in zip(centers, [CORAL, TEAL, GOLD]):
    pts = rng.normal(0, 1.0, size=(26, 2))
    ax.scatter(pts[:, 0] + cx, pts[:, 1] + cy, s=20, color=col, edgecolors=INK, linewidths=0.7)
ax.set_xticks([])
ax.set_yticks([])
ax.set_xlabel("dimenze 1")
ax.set_ylabel("dimenze 2")
ax.set_title("Výstup t-SNE")
save(fig, "tsnezka_scatter.png")

# 10. transformon — histogram zprava zešikmených dat
rng = np.random.default_rng(9)
vals = np.exp(rng.normal(1.2, 0.55, size=220))
fig, ax = new()
ax.hist(vals, bins=18, color=GOLD, edgecolor=INK, linewidth=1.1)
ax.set_xlabel("hodnota")
ax.set_ylabel("četnost")
ax.set_title("Rozdělení hodnot")
save(fig, "transformon_hist.png")

# 11. pcardo — explained variance: bars + cumulative line with 80 % guide
pcs = [1, 2, 3, 4, 5]
ind = [40, 24, 16, 12, 8]
cum = np.cumsum(ind)
fig, ax = new()
ax.bar(pcs, ind, color=TEAL, edgecolor=INK, linewidth=1.2, label="jednotlivá PC (%)", width=0.62)
ax.plot(pcs, cum, color=CORAL, marker="o", markeredgecolor=INK, linewidth=1.8, label="kumulativně (%)")
ax.axhline(80, color=INK, linestyle="--", linewidth=1.0)
ax.text(5.3, 82, "80 %", ha="right", color=INK, fontsize=9)
ax.set_xticks(pcs)
ax.set_ylim(0, 112)
ax.set_xlabel("komponenta")
ax.set_ylabel("vysvětlený rozptyl (%)")
ax.set_title("Vysvětlený rozptyl")
ax.legend(fontsize=8, frameon=False, loc="center right")
save(fig, "pcardo_cumvar.png")

# 12. eigenvalor — loadings heatmap (variables x PCs)
from matplotlib.colors import LinearSegmentedColormap
names = ["Věk", "HR", "QRSd", "AreaQRS", "EDYS"]
L = np.array([[0.15, -0.20, 0.85, 0.80, 0.35],
              [0.75, 0.70, 0.10, -0.15, 0.65]])
fig, ax = new(figsize=(4.2, 2.55))
cmap_l = LinearSegmentedColormap.from_list("mml", [CORAL, PAPER, TEAL])
ax.imshow(L, cmap=cmap_l, vmin=-1, vmax=1, aspect="auto")
ax.set_xticks(range(len(names)))
ax.set_xticklabels(names, fontsize=9)
ax.set_yticks([0, 1])
ax.set_yticklabels(["PC1", "PC2"])
for i in range(2):
    for j in range(len(names)):
        ax.text(j, i, ("%.2f" % L[i, j]).replace(".", ","), ha="center", va="center", fontsize=9, color=INK, fontweight="bold")
ax.set_title("Zátěže proměnných")
for s in ax.spines.values():
    s.set_visible(True)
ax.tick_params(length=0)
save(fig, "eigenvalor_loadings.png")

# 13. korelacka — correlation heatmap
vars_ = ["A", "B", "C", "D"]
Cmx = np.array([[1.00, 0.82, -0.15, 0.10],
                [0.82, 1.00, -0.05, 0.25],
                [-0.15, -0.05, 1.00, -0.74],
                [0.10, 0.25, -0.74, 1.00]])
fig, ax = new(figsize=(4.0, 2.55))
cmap_c = LinearSegmentedColormap.from_list("mmc", [TEAL, PAPER, CORAL])
ax.imshow(Cmx, cmap=cmap_c, vmin=-1, vmax=1)
ax.set_xticks(range(4))
ax.set_xticklabels(vars_)
ax.set_yticks(range(4))
ax.set_yticklabels(vars_)
for i in range(4):
    for j in range(4):
        ax.text(j, i, ("%.2f" % Cmx[i, j]).replace(".", ","), ha="center", va="center", fontsize=9, color=INK, fontweight="bold")
ax.set_title("Korelační matice")
for s in ax.spines.values():
    s.set_visible(True)
ax.tick_params(length=0)
save(fig, "korelacka_heatmap.png")

# 14. tsnezka — small vs large perplexity
rng = np.random.default_rng(31)
fig, axes = plt.subplots(1, 2, figsize=(4.6, 2.45))
for ax, title, frag in ((axes[0], "perplexita = 3", True), (axes[1], "perplexita = 40", False)):
    if frag:
        cent = rng.uniform(-8, 8, size=(5, 2))
        for k in range(5):
            pts = rng.normal(0, 0.45, size=(11, 2)) + cent[k]
            ax.scatter(pts[:, 0], pts[:, 1], s=12, color=(CORAL if k % 2 else TEAL), edgecolors=INK, linewidths=0.5)
    else:
        for (cx, cy), col in zip([(-5, 2), (4, 3), (0, -4)], [CORAL, TEAL, GOLD]):
            pts = rng.normal(0, 1.15, size=(24, 2)) + np.array([cx, cy])
            ax.scatter(pts[:, 0], pts[:, 1], s=12, color=col, edgecolors=INK, linewidths=0.5)
    ax.set_xticks([])
    ax.set_yticks([])
    ax.set_title(title)
    for s in ax.spines.values():
        s.set_visible(True)
save(fig, "tsnezka_perplexity.png")

# 15. umapetak — small vs large n_neighbors
rng = np.random.default_rng(33)
fig, axes = plt.subplots(1, 2, figsize=(4.6, 2.45))
for ax, title, local in ((axes[0], "n_neighbors = 5", True), (axes[1], "n_neighbors = 50", False)):
    if local:
        cent = rng.uniform(-7, 7, size=(7, 2))
        cols = [GOLD, TEAL, CORAL]
        for k in range(7):
            pts = rng.normal(0, 0.5, size=(9, 2)) + cent[k]
            ax.scatter(pts[:, 0], pts[:, 1], s=12, color=cols[k % 3], edgecolors=INK, linewidths=0.5)
    else:
        for (cx, cy), col in zip([(-4.5, 1.5), (4.5, 2), (0, -3.5)], [CORAL, TEAL, GOLD]):
            pts = rng.normal(0, 1.6, size=(26, 2)) + np.array([cx, cy])
            ax.scatter(pts[:, 0], pts[:, 1], s=12, color=col, edgecolors=INK, linewidths=0.5)
    ax.set_xticks([])
    ax.set_yticks([])
    ax.set_title(title)
    for s in ax.spines.values():
        s.set_visible(True)
save(fig, "umapetak_neighbors.png")

print("done")
