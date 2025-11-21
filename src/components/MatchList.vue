<template>
  <div>
    <div style="margin-bottom: 1rem">
      <strong>Your Points:</strong> {{ points }}
      <button @click="resetPoints">Reset</button>
    </div>

    <div>
      <label>Google Sheet CSV URL (public export):</label>
      <input v-model="sheetUrl" style="width: 60%" />
      <button @click="loadMatches">Load</button>
    </div>

    <div v-if="loading">読み込み中…</div>
    <div v-if="error" style="color: red">{{ error }}</div>

    <ul>
      <li v-for="(m, idx) in matches" :key="idx" style="margin: 0.5rem 0">
        <div>
          <strong>{{ m.teamA }} vs {{ m.teamB }}</strong>
          <div>{{ m.time }}</div>
        </div>
        <div>
          <input
            v-model.number="bets[idx]"
            type="number"
            min="0"
            :max="points"
          />
          <button @click="placeBet(idx)">Bet</button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from "vue";
import { fetchCsvFromSheet } from "../services/sheetService";
import {
  getPoints,
  setPoints,
  resetPoints as clearPoints,
} from "../utils/pointsStorage";

export default {
  setup() {
    const matches = ref([]);
    const bets = reactive([]);
    const sheetUrl = ref("");
    const loading = ref(false);
    const error = ref(null);
    const points = ref(getPoints());

    onMounted(() => {
      // placeholder: could auto-load a sample URL
    });

    async function loadMatches() {
      error.value = null;
      loading.value = true;
      try {
        const rows = await fetchCsvFromSheet(sheetUrl.value);
        // expect columns: time, teamA, teamB
        matches.value = rows.map((r) => ({
          time: r[0] || "",
          teamA: r[1] || "",
          teamB: r[2] || "",
        }));
        // reset bets array
        matches.value.forEach((_, i) => (bets[i] = 0));
      } catch (e) {
        error.value = e.message || String(e);
      } finally {
        loading.value = false;
      }
    }

    function placeBet(idx) {
      const amount = Number(bets[idx] || 0);
      if (!amount || amount <= 0) return;
      if (amount > points.value) {
        error.value = "ポイントが足りません";
        return;
      }
      points.value -= amount;
      setPoints(points.value);
      // record bet locally (could also push to a sheet)
      alert(
        `ベット完了: ${matches.value[idx].teamA} vs ${matches.value[idx].teamB} - ${amount} points`
      );
    }

    function resetPoints() {
      clearPoints();
      points.value = getPoints();
    }

    return {
      matches,
      bets,
      sheetUrl,
      loading,
      error,
      loadMatches,
      placeBet,
      points,
      resetPoints,
    };
  },
};
</script>
