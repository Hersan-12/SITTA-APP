// js/components/do-tracking.js
Vue.component("do-tracking", {
  template: "#tpl-do-tracking",
  data() {
    return {
      loading: true,
      error: "",
      doList: [],
      pengirimanList: [],
      paketList: [],
      searchMode: "do",
      search: "",
      appliedSearch: "",
      appliedMode: "do",
      form: {
        nim: "",
        nama: "",
        ekspedisi: "",
        paketKode: "",
        tanggalKirim: "",
      },
      perjalananForm: {
        nomor: "",
        keterangan: "",
      },
    };
  },

  created() {
    this.load();
  },

  methods: {
    // ========================
    // Helper LocalStorage
    // ========================
    loadExtraDo() {
      const raw = localStorage.getItem("extraDoData");
      if (!raw) return [];
      try {
        return JSON.parse(raw);
      } catch (e) {
        return [];
      }
    },
    saveExtraDo(arr) {
      localStorage.setItem("extraDoData", JSON.stringify(arr));
    },

    loadExtraPerjalanan() {
      const raw = localStorage.getItem("extraPerjalananByDo");
      if (!raw) return {};
      try {
        return JSON.parse(raw);
      } catch (e) {
        return {};
      }
    },
    saveExtraPerjalanan(map) {
      localStorage.setItem("extraPerjalananByDo", JSON.stringify(map));
    },

    loadHistory() {
      const raw = localStorage.getItem("historyData");
      if (!raw) return [];
      try {
        return JSON.parse(raw);
      } catch (e) {
        return [];
      }
    },
    saveHistory(arr) {
      localStorage.setItem("historyData", JSON.stringify(arr));
    },

    // ========================
    // Load data (JSON + extra)
    // ========================
    async load() {
      this.loading = true;
      this.error = "";
      try {
        const data = await ApiService.getData();
        this.paketList = data.paket || [];
        this.pengirimanList = data.pengirimanList || [];

        // ---- Data bawaan dari JSON (base DO) ----
        const baseTracking = data.tracking || [];
        const map = {};

        baseTracking.forEach((obj) => {
          const key = Object.keys(obj)[0];
          const val = obj[key];
          if (!map[key]) {
            map[key] = {
              nomor: key,
              nim: val.nim,
              nama: val.nama,
              status: val.status,
              ekspedisi: val.ekspedisi,
              tanggalKirim: val.tanggalKirim,
              paket: val.paket,
              total: val.total,
              perjalanan: Array.isArray(val.perjalanan)
                ? val.perjalanan.slice()
                : [],
              isBase: true, // penanda DO dari JSON
            };
          } else {
            // kalau di JSON ada entry do yang sama lagi, cukup abaikan
          }
        });

        let baseList = Object.values(map).map((d) => {
          const p = this.paketList.find((x) => x.kode === d.paket);
          return {
            ...d,
            paketNama: p ? p.nama : d.paket,
            paketIsi: p ? p.isi.slice() : [],
          };
        });

        // ---- Perjalanan tambahan DO base (disimpan terpisah) ----
        const extraPerMap = this.loadExtraPerjalanan();
        baseList = baseList.map((d) => {
          const extraPer = Array.isArray(extraPerMap[d.nomor])
            ? extraPerMap[d.nomor]
            : [];
          return {
            ...d,
            perjalanan: d.perjalanan.concat(extraPer),
          };
        });

        // ---- Data DO tambahan dari localStorage ----
        const extraDo = this.loadExtraDo().map((d) => ({
          ...d,
          isBase: false,
        }));

        // Hindari duplikasi nomor DO antara base dan extra
        const baseNomor = new Set(baseList.map((d) => d.nomor));
        const extraFiltered = extraDo.filter((d) => !baseNomor.has(d.nomor));

        this.doList = baseList.concat(extraFiltered);
      } catch (err) {
        this.error =
          err && err.message
            ? err.message
            : "Gagal memuat data tracking DO.";
      } finally {
        this.loading = false;
      }
    },

    // ========================
    // Pencarian
    // ========================
    applySearch() {
      this.appliedSearch = this.search;
      this.appliedMode = this.searchMode;
    },
    resetSearch() {
      this.search = "";
      this.appliedSearch = "";
    },
    clearResult() {
      this.appliedSearch = "";
      this.search = "";
    },

    // ========================
    // Tambah DO Baru
    // ========================
    submitDo() {
      if (
        !this.form.nim ||
        !this.form.nama ||
        !this.form.ekspedisi ||
        !this.form.paketKode ||
        !this.form.tanggalKirim
      ) {
        alert("Mohon isi semua field DO.");
        return;
      }

      const paket = this.paketList.find(
        (p) => p.kode === this.form.paketKode
      );
      const nomor = this.nextDoNumber;

      const newDo = {
        nomor,
        nim: this.form.nim,
        nama: this.form.nama,
        status: "Dalam Perjalanan",
        ekspedisi: this.form.ekspedisi,
        tanggalKirim: this.form.tanggalKirim,
        paket: this.form.paketKode,
        total: paket ? paket.harga : 0,
        perjalanan: [],
        paketNama: paket ? paket.nama : this.form.paketKode,
        paketIsi: paket ? paket.isi.slice() : [],
        isBase: false, // DO tambahan
      };

      // Tambah ke tampilan
      this.doList.push(newDo);

      // Simpan ke extraDoData
      const extra = this.loadExtraDo();
      extra.push(newDo);
      this.saveExtraDo(extra);

      // Simpan ringkasan ke histori
      const hist = this.loadHistory();
      hist.push({
        nomor: newDo.nomor,
        nim: newDo.nim,
        nama: newDo.nama,
        paketNama: newDo.paketNama,
        total: newDo.total,
        tanggalKirim: newDo.tanggalKirim,
        statusTerbaru: "-",
      });
      this.saveHistory(hist);
      this.$root.$emit("refresh-history");

      // Reset form
      this.form = {
        nim: "",
        nama: "",
        ekspedisi: "",
        paketKode: "",
        tanggalKirim: "",
      };

      alert("DO baru berhasil disimpan.");
    },

    // ========================
    // Tambah Status Perjalanan
    // ========================
    submitPerjalanan() {
      if (!this.perjalananForm.nomor || !this.perjalananForm.keterangan) {
        alert("Nomor DO dan keterangan wajib diisi.");
        return;
      }

      const d = this.doList.find(
        (x) => x.nomor === this.perjalananForm.nomor
      );
      if (!d) {
        alert("Nomor DO tidak ditemukan.");
        return;
      }

      const now = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      const waktu =
        now.getFullYear() +
        "-" +
        pad(now.getMonth() + 1) +
        "-" +
        pad(now.getDate()) +
        " " +
        pad(now.getHours()) +
        ":" +
        pad(now.getMinutes()) +
        ":" +
        pad(now.getSeconds());

      const perjalananBaru = {
        waktu,
        keterangan: this.perjalananForm.keterangan,
      };

      // Tambah ke tampilan
      if (!Array.isArray(d.perjalanan)) d.perjalanan = [];
      d.perjalanan.push(perjalananBaru);

      // Simpan ke storage:
      if (d.isBase) {
        // base DO: simpan perjalanan tambahan di extraPerjalananByDo
        const extraPer = this.loadExtraPerjalanan();
        if (!Array.isArray(extraPer[d.nomor])) {
          extraPer[d.nomor] = [];
        }
        extraPer[d.nomor].push(perjalananBaru);
        this.saveExtraPerjalanan(extraPer);
      } else {
        // DO tambahan: simpan di extraDoData
        const extra = this.loadExtraDo();
        const idx = extra.findIndex((x) => x.nomor === d.nomor);
        if (idx !== -1) {
          if (!Array.isArray(extra[idx].perjalanan)) {
            extra[idx].perjalanan = [];
          }
          extra[idx].perjalanan.push(perjalananBaru);
          this.saveExtraDo(extra);
        }
      }

      // Update histori: status terbaru
      const hist = this.loadHistory();
      const hIdx = hist.findIndex((x) => x.nomor === d.nomor);
      if (hIdx !== -1) {
        hist[hIdx].statusTerbaru = this.perjalananForm.keterangan;
        this.saveHistory(hist);
        this.$root.$emit("refresh-history");
      }

      this.perjalananForm.keterangan = "";
      alert("Status perjalanan berhasil ditambahkan.");
    },

    // ========================
    // Hapus DO (hanya DO tambahan)
    // ========================
    hapusDo(nomor) {
      const target = this.doList.find((d) => d.nomor === nomor);
      if (!target) {
        alert("Data DO tidak ditemukan.");
        return;
      }

      if (target.isBase) {
        alert(
          "DO bawaan (data awal) tidak bisa dihapus. Hanya DO tambahan yang boleh dihapus."
        );
        return;
      }

      if (!confirm(`Hapus DO ${nomor}?`)) return;

      // Hapus dari extraDoData
      let extra = this.loadExtraDo();
      extra = extra.filter((d) => d.nomor !== nomor);
      this.saveExtraDo(extra);

      // Hapus dari tampilan
      this.doList = this.doList.filter((d) => d.nomor !== nomor);

      // Hapus dari histori
      let hist = this.loadHistory();
      hist = hist.filter((h) => h.nomor !== nomor);
      this.saveHistory(hist);
      this.$root.$emit("refresh-history");

      // Re-apply pencarian (supaya list di hasil pencarian ikut update)
      this.applySearch();

      alert("DO tambahan berhasil dihapus.");
    },
  },

  computed: {
  filteredDoList() {
    let list = this.doList;

    if (this.appliedSearch) {
      const s = this.appliedSearch.toLowerCase();
      list = list.filter(d =>
        this.appliedMode === "nim"
          ? d.nim.toLowerCase().includes(s)
          : d.nomor.toLowerCase().includes(s)
      );
    }

    return list.map(d => {
      const seen = new Set();
      const perjalanan = [];

      // filter & hapus duplikat perjalanan
      for (let i = d.perjalanan.length - 1; i >= 0; i--) {
        const p = d.perjalanan[i];
        const id = (p.waktu || "") + "|" + (p.keterangan || "");
        if (!seen.has(id)) {
          perjalanan.unshift(p);
          seen.add(id);
        }
      }

      return { ...d, perjalanan };
    });
  },

  selectedPaket() {
    return (
      this.paketList.find((p) => p.kode === this.form.paketKode) || null
    );
  },

  nextDoNumber() {
    const year = new Date().getFullYear();
    const prefix = `DO${year}-`;
    const nums = this.doList
      .filter((d) => d.nomor.startsWith(prefix))
      .map((d) => parseInt(d.nomor.slice(prefix.length), 10))
      .filter((n) => !isNaN(n));
    const next = nums.length ? Math.max(...nums) + 1 : 1;
    return prefix + String(next).padStart(4, "0");
  }
}
});
