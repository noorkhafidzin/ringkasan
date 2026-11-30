# Template Ringkasan Bab (Contoh dengan Persamaan KaTeX)

## 1. Tujuan Pembelajaran
- Memahami hukum termodinamika dan kesetimbangan kimia.
- Menghitung energi bebas Gibbs ($\Delta G^\circ$) menggunakan persamaan KaTeX.
- Menganalisis hubungan antara konstanta kesetimbangan ($K$) dan suhu ($T$).

---

## 2. Konsep Kunci
Persamaan termodinamika kimia menghubungkan entalpi ($\Delta H$), entropi ($\Delta S$), dan temperatur mutlak ($T$ dalam Kelvin).

Reaksi berlangsung spontan pada tekanan dan suhu tetap jika:
$$
\Delta G < 0
$$

Sistem berada dalam kesetimbangan ketika:
$$
\Delta G = 0
$$

---

## 3. Rumus Penting (Gunakan Format KaTeX)

> **Panduan Sintaks KaTeX:**
> - Gunakan dollar tunggal `$ ... $` untuk rumus inline (menyatu dengan teks).
> - Gunakan dollar ganda `$$ ... $$` untuk rumus display (tampil di baris tersendiri di tengah).
> - Pecahan: `\frac{pembilang}{penyebut}`
> - Pangkat & Indeks: `x^2`, `a_{ij}`, `\Delta G^\circ`
> - Simbol Kimia: gunakan `\text{...}`, contoh: `\text{H}_2\text{O}`
> - Simbol Yunani: `\Delta`, `\alpha`, `\beta`, `\theta`, `\pi`, `\lambda`

### Energi Bebas Gibbs
$$
\Delta G^\circ = \Delta H^\circ - T\Delta S^\circ
$$

### Hubungan Energi Gibbs dengan Konstanta Kesetimbangan
$$
\Delta G^\circ = -RT \ln K
$$

Keterangan:
- $R = 8.314\text{ J}\cdot\text{mol}^{-1}\cdot\text{K}^{-1}$ (Konstanta gas ideal)
- $T$ = Temperatur mutlak ($\text{K}$)
- $K$ = Konstanta kesetimbangan

### Persamaan Van 't Hoff
$$
\ln\left(\frac{K_2}{K_1}\right) = -\frac{\Delta H^\circ}{R} \left(\frac{1}{T_2} - \frac{1}{T_1}\right)
$$

### Contoh Persamaan Reaksi Kimia
$$
\text{N}_2\text{(g)} + 3\text{H}_2\text{(g)} \rightleftharpoons 2\text{NH}_3\text{(g)} \quad (\Delta H^\circ = -92.2\text{ kJ/mol})
$$

---

## 4. Contoh Perhitungan Soal

> **Contoh:**
> Diketahui suatu reaksi memiliki $\Delta H^\circ = -40\text{ kJ/mol}$ dan $\Delta S^\circ = -100\text{ J/(mol}\cdot\text{K)}$.
> Tentukan apakah reaksi berlangsung spontan pada suhu $T = 300\text{ K}$!
>
> **Penyelesaian:**
> Konversi satuan: $\Delta H^\circ = -40\,000\text{ J/mol}$.
> $$
> \begin{aligned}
> \Delta G^\circ &= \Delta H^\circ - T\Delta S^\circ \\
> &= -40\,000\text{ J/mol} - (300\text{ K})(-100\text{ J/(mol}\cdot\text{K)}) \\
> &= -40\,000 + 30\,000 = -10\,000\text{ J/mol} = \mathbf{-10\text{ kJ/mol}}
> \end{aligned}
> $$
> Karena $\Delta G^\circ < 0$, maka reaksi berlangsung **spontan** pada $300\text{ K}$.

---

## 5. Kesimpulan
- Nilai $\Delta G^\circ$ menentukan spontanitas suatu reaksi kimia.
- Peningkatan suhu dapat membalikkan spontanitas jika $\Delta H^\circ$ dan $\Delta S^\circ$ memiliki tanda yang sama.
