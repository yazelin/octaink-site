# 字型

- **青柳隷書しも 2.01**（`aoyagi-site.woff2`）：頁面標題、區塊標題、主導覽與 18 px 以上的大按鈕。原作者 SIMO 說明可免費使用（含商用）與免費再散布，散布時須附原始[使用方法](フォントの使用方法.txt)與[字型解說](フォントの解説.pdf)（使用方法為日文 CP932 純文字）。
- **Noto Serif TC**（`noto-serif-tc-site.woff2`）：內文、說明、表單、小字與青柳隷書缺字。採 [SIL Open Font License 1.1](NotoSerifTC-OFL.txt)，[原始字型與授權](https://github.com/google/fonts/tree/main/ofl/notoseriftc)。

兩份都是只含站內用字的子集。青柳隷書沒有的字（例如「檔」「黑」「妳」）由 CSS 逐字改用 Noto Serif TC；輸入的文字超出子集時，改用裝置上的明體。
