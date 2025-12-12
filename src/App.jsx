import React, { useState, useMemo, useEffect } from 'react';

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + Number(days));
  return d;
}
function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString();
}

const LOCAL_KEY = 'femfit_saved_cycles_v1';

export default function FEMFITApp() {
  const [lastPeriod, setLastPeriod] = useState('');
  const [cycleLength, setCycleLength] = useState(28);
  const [selectedColor, setSelectedColor] = useState('normal');
  const [pain, setPain] = useState(3);

  const [savedCycles, setSavedCycles] = useState([]);
  const [savedMessage, setSavedMessage] = useState('');

  // Load saved cycles from localStorage once on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) setSavedCycles(JSON.parse(raw));
    } catch (e) {
      console.error('Failed to load saved cycles', e);
    }
  }, []);

  // Derived calculations
  const nextPeriod = useMemo(() => {
    if (!lastPeriod) return '';
    return formatDate(addDays(lastPeriod, cycleLength));
  }, [lastPeriod, cycleLength]);

  const fertileWindow = useMemo(() => {
    if (!lastPeriod) return null;
    const ovulationDayOffset = cycleLength - 14;
    const ovulationDate = addDays(lastPeriod, ovulationDayOffset);
    const start = addDays(ovulationDate, -4);
    const end = addDays(ovulationDate, 1);
    return { start: formatDate(start), ovulation: formatDate(ovulationDate), end: formatDate(end) };
  }, [lastPeriod, cycleLength]);

  const pregnancyRisk = useMemo(() => {
    if (!lastPeriod) return '';
    const today = new Date();
    const ovulationDayOffset = cycleLength - 14;
    const ovulationDate = addDays(lastPeriod, ovulationDayOffset);
    const fertileStart = addDays(ovulationDate, -4);
    const fertileEnd = addDays(ovulationDate, 1);
    if (today >= fertileStart && today <= fertileEnd) return 'Higher';
    return 'Lower';
  }, [lastPeriod, cycleLength]);

  const colorAdvice = useMemo(() => {
    const map = {
      normal: 'Usually healthy. Track volume & pattern. Stay hydrated and maintain nutrition.',
      bright_red: 'Bright red: fresh flow — likely normal, but monitor for heavy ongoing bleeding.',
      dark_red: 'Dark red/brown: older blood — often normal at start or end of cycle.',
      pink: 'Pink: dilute blood, may indicate lighter flow or spotting. Hydration and rest can help.',
      clotty: 'Clotty: small clots can be normal. If large clots or very heavy flow, consult a doctor.'
    };
    return map[selectedColor] || map['normal'];
  }, [selectedColor]);

  const painTips = useMemo(() => {
    if (pain <= 3) return ['Light exercise or stretching', 'Warm compress', 'Over-the-counter pain reliever if needed'];
    if (pain <= 6) return ['Gentle yoga or walking', 'Heat pad + magnesium-rich foods', 'Consider NSAID (after consulting instructions)'];
    return ['See a healthcare professional', 'Consider tracking pain pattern', 'If dizziness/fever/very heavy bleeding — seek care'];
  }, [pain]);

  // Save current cycle to localStorage
  function saveCycle() {
    if (!lastPeriod) {
      setSavedMessage('Please set Last Period Date before saving.');
      setTimeout(() => setSavedMessage(''), 3000);
      return;
    }

    const record = {
      id: Date.now(),
      lastPeriod,
      cycleLength,
      selectedColor,
      pain,
      savedAt: new Date().toISOString()
    };

    const next = [record, ...savedCycles].slice(0, 50); // keep most recent 50
    setSavedCycles(next);
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
      setSavedMessage('Cycle saved ✓');
      setTimeout(() => setSavedMessage(''), 2500);
    } catch (e) {
      console.error('Failed to save', e);
      setSavedMessage('Save failed — check storage.');
      setTimeout(() => setSavedMessage(''), 3500);
    }
  }

  // Load a saved cycle into the UI
  function loadSavedCycle(record) {
    setLastPeriod(record.lastPeriod);
    setCycleLength(record.cycleLength);
    setSelectedColor(record.selectedColor);
    setPain(record.pain);
    setSavedMessage('Loaded saved cycle');
    setTimeout(() => setSavedMessage(''), 1800);
  }

  // Remove one saved record
  function deleteSaved(id) {
    const next = savedCycles.filter(s => s.id !== id);
    setSavedCycles(next);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
  }

  // Export saved cycles CSV
  function exportCSV() {
    if (!savedCycles.length) {
      setSavedMessage('No saved cycles to export.');
      setTimeout(() => setSavedMessage(''), 1800);
      return;
    }
    const header = ['id', 'lastPeriod', 'cycleLength', 'selectedColor', 'pain', 'savedAt'];
    const rows = savedCycles.map(s => header.map(h => JSON.stringify(s[h] ?? '')).join(','));
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'femfit_cycles.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 py-10 px-4 sm:px-6 lg:px-12 font-sans">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl overflow-hidden">
        <header className="p-6 bg-gradient-to-r from-[#5D2B5E] to-[#7B3B7B] text-white">
          <h1 className="text-3xl font-extrabold">FEMFIT</h1>
          <p className="mt-1 text-sm opacity-90">Your friendly menstrual cycle tracker with helpful tips and color-based insights</p>
        </header>

        <main className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-r from-white to-gray-50 p-5 rounded-xl border border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800">Track your cycle</h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col">
                  <span className="text-sm text-gray-600">Last Period Date</span>
                  <input
                    type="date"
                    className="mt-1 p-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-[#7B3B7B]"
                    value={lastPeriod}
                    onChange={(e) => setLastPeriod(e.target.value)}
                    aria-label="Last period date"
                  />
                </label>

                <label className="flex flex-col">
                  <span className="text-sm text-gray-600">Cycle Length (days)</span>
                  <input
                    type="number"
                    min="20"
                    max="45"
                    className="mt-1 p-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-[#7B3B7B]"
                    value={cycleLength}
                    onChange={(e) => setCycleLength(Number(e.target.value))}
                    aria-label="Cycle length in days"
                  />
                </label>
              </div>

              <div className="mt-4 flex flex-wrap gap-3 items-center">
                <button
                  onClick={() => {
                    const t = new Date();
                    const iso = t.toISOString().slice(0, 10);
                    setLastPeriod(iso);
                  }}
                  className="px-4 py-2 rounded-md bg-white/80 border hover:bg-white"
                >
                  Set to Today
                </button>

                <div className="ml-auto text-sm text-gray-600">Tip: average cycle is 28 days — but yours is unique.</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">Period Color</h2>
              <p className="text-sm text-gray-600 mt-1">Select the color that matches your flow to get tailored suggestions.</p>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                <button onClick={() => setSelectedColor('bright_red')} className={`p-3 rounded-lg border ${selectedColor === 'bright_red' ? 'ring-2 ring-[#5D2B5E]' : ''}`}>
                  <div className="h-8 rounded-md bg-red-500" />
                  <div className="mt-2 text-xs text-gray-700">Bright Red</div>
                </button>

                <button onClick={() => setSelectedColor('dark_red')} className={`p-3 rounded-lg border ${selectedColor === 'dark_red' ? 'ring-2 ring-[#5D2B5E]' : ''}`}>
                  <div className="h-8 rounded-md bg-red-900" />
                  <div className="mt-2 text-xs text-gray-700">Dark Red</div>
                </button>

                <button onClick={() => setSelectedColor('pink')} className={`p-3 rounded-lg border ${selectedColor === 'pink' ? 'ring-2 ring-[#5D2B5E]' : ''}`}>
                  <div className="h-8 rounded-md bg-pink-300" />
                  <div className="mt-2 text-xs text-gray-700">Pink</div>
                </button>

                <button onClick={() => setSelectedColor('clotty')} className={`p-3 rounded-lg border ${selectedColor === 'clotty' ? 'ring-2 ring-[#5D2B5E]' : ''}`}>
                  <div className="h-8 rounded-md bg-amber-800" />
                  <div className="mt-2 text-xs text-gray-700">Clotty</div>
                </button>

                <button onClick={() => setSelectedColor('normal')} className={`p-3 rounded-lg border ${selectedColor === 'normal' ? 'ring-2 ring-[#5D2B5E]' : ''}`}>
                  <div className="h-8 rounded-md bg-red-400" />
                  <div className="mt-2 text-xs text-gray-700">Normal</div>
                </button>
              </div>

              <div className="mt-4 p-4 rounded-md bg-gray-50 border">
                <strong className="block text-sm">Suggestion</strong>
                <p className="mt-1 text-sm text-gray-700">{colorAdvice}</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">Pain Management</h2>
              <p className="text-sm text-gray-600 mt-1">Rate your pain and get personalized relief tips.</p>

              <div className="mt-4">
                <label className="text-sm text-gray-600">Pain: {pain} / 10</label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={pain}
                  onChange={(e) => setPain(Number(e.target.value))}
                  className="w-full mt-2"
                />

                <ul className="mt-3 list-disc list-inside text-sm text-gray-700">
                  {painTips.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="p-5 rounded-xl bg-white border shadow-sm">
              <h3 className="text-sm text-gray-500">Cycle Information</h3>
              <div className="mt-3">
                <div className="text-xs text-gray-600">Next Period</div>
                <div className="mt-1 font-medium text-gray-800">{nextPeriod || '—'}</div>
              </div>

              <div className="mt-4">
                <div className="text-xs text-gray-600">Pregnancy Risk</div>
                <div className={`mt-1 font-semibold ${pregnancyRisk === 'Higher' ? 'text-rose-600' : 'text-emerald-600'}`}>{pregnancyRisk || '—'}</div>
              </div>

              <div className="mt-4 text-sm text-gray-600">
                <div>Fertile window:</div>
                <div className="mt-1">{fertileWindow ? `${fertileWindow.start} — ${fertileWindow.end}` : '—'}</div>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white border shadow-sm">
              <h3 className="text-sm text-gray-500">Quick Actions</h3>
              <div className="mt-3 flex flex-col gap-2">
                <button onClick={saveCycle} className="px-4 py-2 rounded-md bg-[#5D2B5E] text-white hover:opacity-95">Save Cycle</button>
                <button onClick={exportCSV} className="px-4 py-2 rounded-md border">Export Data</button>
                <button className="px-4 py-2 rounded-md border">View Insights</button>
              </div>
              {savedMessage && <div className="mt-3 text-sm text-green-600">{savedMessage}</div>}
            </div>

            <div className="p-5 rounded-xl bg-white border shadow-sm">
              <h3 className="text-sm text-gray-500">Saved Cycles</h3>
              <div className="mt-2 space-y-2">
                {savedCycles.length === 0 && <div className="text-sm text-gray-600">No saved cycles yet.</div>}
                {savedCycles.map(s => (
                  <div key={s.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <div className="text-sm font-medium">{formatDate(s.lastPeriod)} • {s.cycleLength}d</div>
                      <div className="text-xs text-gray-500">Saved {new Date(s.savedAt).toLocaleString()}</div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => loadSavedCycle(s)} className="text-xs px-2 py-1 border rounded">Load</button>
                      <button onClick={() => deleteSaved(s.id)} className="text-xs px-2 py-1 border rounded">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white border shadow-sm">
              <h3 className="text-sm text-gray-500">Careful Notes</h3>
              <ul className="mt-2 text-sm text-gray-700 list-disc list-inside">
                <li>Track symptoms for 3+ cycles to detect patterns.</li>
                <li>If you experience very heavy bleeding, seek medical care.</li>
                <li>Use the color suggestions as general guidance — not a diagnosis.</li>
              </ul>
            </div>
          </aside>
        </main>

        <footer className="p-6 text-center text-sm text-gray-500">Powered by FEMFIT • Designed with care • Not medical advice</footer>
      </div>
    </div>
  );
}
