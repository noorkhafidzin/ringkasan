# ==============================================================================
# TEMPLATE IMPORT LATIHAN SOAL (DENGAN CONTOH PERSAMAAN MATEMATIKA / KATEX)
# ==============================================================================
# Petunjuk Penggunaan:
# 1. Setiap soal diawali dengan "Q: <teks soal>"
# 2. Pilihan opsi diawali dengan "A) ", "B) ", "C) ", "D) ", atau "E) " (2-5 opsi)
# 3. Kunci jawaban dapat ditandai dengan tanda bintang (*) di ujung opsi yang benar,
#    ATAU menggunakan baris "Kunci: B" / "Jawaban: B".
# 4. Pembahasan bersifat opsional, diawali dengan "Pembahasan: <penjelasan>"
# 5. Antara satu soal dengan soal berikutnya dipisahkan oleh satu atau lebih baris kosong.
# 6. Untuk rumus/persamaan matematika, gunakan sintaks KaTeX:
#    - Rumus sebaris (inline): $E = mc^2$
#    - Rumus blok/tengah (display): $$F = G \frac{m_1 m_2}{r^2}$$
#    - Pecahan: \frac{pembilang}{penyebut}
#    - Pangkat/indeks: x^2 atau \text{H}_2\text{O}
#    - Simbol Yunani: \Delta, \alpha, \beta, \theta, \pi, \lambda
# ==============================================================================

Q: Sebuah partikel bergerak lurus dengan percepatan konstan $a$. Jika kecepatan awal partikel adalah $v_0$ dan bergerak selama waktu $t$, maka rumus perpindahan $s$ yang benar adalah...
A) $s = v_0 t + \frac{1}{2} a t^2$ *
B) $s = v_0 t + a t^2$
C) $s = 2 v_0 t + \frac{1}{2} a t^2$
D) $s = \frac{v_0 + v_t}{2 t}$
Pembahasan: Berdasarkan persamaan kinematika gerak lurus berubah beraturan (GLBB):
$$s = \int_0^t (v_0 + at) \, dt = v_0 t + \frac{1}{2} a t^2$$
Opsi A adalah jawaban yang tepat.

Q: Dalam termodinamika kimia, reaksi berlangsung spontan pada suhu dan tekanan konstan apabila nilai perubahan energi bebas Gibbs memenuhi kriteria:
A) $\Delta G^\circ > 0$
B) $\Delta G^\circ = 0$
C) $\Delta G^\circ < 0$ *
D) $\Delta H^\circ > T\Delta S^\circ$
E) $\Delta S^\circ < 0$
Pembahasan: Syarat kespontanan reaksi pada suhu ($T$) dan tekanan konstan adalah nilai $\Delta G < 0$ (negatif). Jika $\Delta G = 0$, sistem berada dalam keadaan kesetimbangan.

Q: Diberikan suatu fungsi $f(x) = 3x^2 - 4x + 5$. Nilai turunan pertama fungsi tersebut pada titik $x = 2$, yaitu $f'(2)$, adalah...
A) 6
B) 8 *
C) 10
D) 12
Pembahasan: Turunkan fungsi terlebih dahulu:
$$f'(x) = \frac{d}{dx}(3x^2 - 4x + 5) = 6x - 4$$
Substitusikan $x = 2$:
$$f'(2) = 6(2) - 4 = 12 - 4 = 8$$

Q: Berapakah hasil dari integral tentu berikut?
$$\int_0^{\pi/2} \cos(x) \, dx$$
A) 0
B) $1/2$
C) 1 *
D) $\pi$
Pembahasan: Antiturunan dari $\cos(x)$ adalah $\sin(x)$:
$$\int_0^{\pi/2} \cos(x) \, dx = \left[ \sin(x) \right]_0^{\pi/2} = \sin\left(\frac{\pi}{2}\right) - \sin(0) = 1 - 0 = 1$$

Q: Unsur klorin memiliki nomor atom 17. Konfigurasi elektron klorin pada keadaan dasar menurut mekanika kuantum adalah...
A) $1s^2 \, 2s^2 \, 2p^6 \, 3s^2 \, 3p^5$ *
B) $1s^2 \, 2s^2 \, 2p^6 \, 3s^1 \, 3p^6$
C) $1s^2 \, 2s^2 \, 2p^6 \, 3s^2 \, 3p^6$
D) $1s^2 \, 2s^2 \, 2p^6 \, 3d^7$
Pembahasan: Klorin memiliki 17 elektron. Pengisian orbital mengikuti asas Aufbau:
$1s$ (2 elektron), $2s$ (2 elektron), $2p$ (6 elektron), $3s$ (2 elektron), dan orbital terakhir $3p$ menampung 5 elektron sisa.
Jadi konfigurasinya adalah $1s^2 2s^2 2p^6 3s^2 3p^5$ atau disingkat $[\text{Ne}] \, 3s^2 \, 3p^5$.
