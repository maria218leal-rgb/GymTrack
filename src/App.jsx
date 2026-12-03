
import { useEffect, useState } from 'react';
import './App.css';

const exercises = [
  'Supino plano',
  'Supino inclinado',
  'Aberturas com halteres',
  'Puxada frontal',
  'Remada baixa',
  'Peso morto',
  'Agachamento',
  'Leg press',
  'Extensão de pernas',
  'Press de ombros',
  'Elevações laterais',
  'Curl de bíceps',
  'Extensão de tríceps'
];

const initialPlans = [
  { name: 'Peito e Tríceps', exercises: ['Supino plano', 'Supino inclinado'] },
  { name: 'Costas e Bíceps', exercises: ['Puxada frontal', 'Remada baixa'] },
  { name: 'Pernas', exercises: ['Agachamento', 'Leg press'] },
  { name: 'Ombros', exercises: ['Press de ombros', 'Elevações laterais'] }
];

function App() {
  const [tab, setTab] = useState('treino');
  const [exercise, setExercise] = useState('Supino plano');
  const [weight, setWeight] = useState('60');
  const [reps, setReps] = useState('10');
  const [sets, setSets] = useState([]);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('gymtrack-history')) || [];
    } catch {
      return [];
    }
  });
  const [plans, setPlans] = useState(initialPlans);
  const [plan, setPlan] = useState('Peito e Tríceps');
  const [newPlan, setNewPlan] = useState('');

  useEffect(() => {
    localStorage.setItem('gymtrack-history', JSON.stringify(history));
  }, [history]);

  const previous = history
    .flatMap(session => session.exercises || [])
    .filter(item => item.name === exercise)
    .at(-1);

  function addSet() {
    if (weight === '' || reps === '' || Number(weight) < 0 || Number(reps) < 1) return;

    setSets(current => [
      ...current,
      {
        id: Date.now() + Math.random(),
        name: exercise,
        weight: Number(weight),
        reps: Number(reps)
      }
    ]);
  }

  function finishWorkout() {
    if (sets.length === 0) return;

    const session = {
      id: Date.now(),
      date: new Date().toISOString(),
      plan,
      exercises: sets
    };

    setHistory(current => [session, ...current]);
    setSets([]);
    setTab('historico');
  }

  function addPlan() {
    if (!newPlan.trim()) return;
    setPlans(current => [
      ...current,
      { name: newPlan.trim(), exercises: [] }
    ]);
    setPlan(newPlan.trim());
    setNewPlan('');
  }

  const totalSets = history.reduce(
    (total, session) => total + session.exercises.length, 0
  );

  const allExercises = history.flatMap(
    session => session.exercises
  );

  const bestWeight = Math.max(
    0,
    ...allExercises.map(item => item.weight)
  );

  return (
    <main className="app">
      <header className="header">
        <div className="brand">
          <div className="logo">G</div>
          <div>
            <h1>GymTrack<span>.</span></h1>
            <p>O teu treino. A tua evolução.</p>
          </div>
        </div>
        <div className="status">● PESSOAL</div>
      </header>

      <section className="welcome">
        <p className="eyebrow">BEM-VINDO DE VOLTA</p>
        <h2>Olá, atleta! <span>💪</span></h2>
        <p>Hoje é um bom dia para superar os teus limites.</p>
      </section>

      <section className="stats">
        <div className="stat-card">
          <span>Treinos realizados</span>
          <strong>{history.length}</strong>
          <small>sessões guardadas</small>
        </div>
        <div className="stat-card">
          <span>Séries registadas</span>
          <strong>{totalSets}</strong>
          <small>no histórico</small>
        </div>
        <div className="stat-card">
          <span>Maior carga</span>
          <strong>{bestWeight}<small> kg</small></strong>
          <small>peso registado</small>
        </div>
      </section>

      <nav className="navigation">
        {[
          ['treino', '🏋️', 'Treino'],
          ['historico', '📋', 'Histórico'],
          ['evolucao', '📈', 'Evolução'],
          ['planos', '📅', 'Planos']
        ].map(([value, icon, label]) => (
          <button
            key={value}
            className={tab === value ? 'nav-item active' : 'nav-item'}
            onClick={() => setTab(value)}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </nav>

      {tab === 'treino' && (
        <section className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">VAMOS TREINAR</p>
              <h2>Registar treino</h2>
            </div>
            <span className="live-dot">● EM CURSO</span>
          </div>

          <label>Plano de treino</label>
          <select value={plan} onChange={e => setPlan(e.target.value)}>
            {plans.map(item => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>

          <label>Escolher exercício</label>
          <select
            value={exercise}
            onChange={e => setExercise(e.target.value)}
          >
            {exercises.map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          {previous && (
            <div className="previous">
              Último registo: <strong>{previous.weight} kg × {previous.reps} reps</strong>
            </div>
          )}

          <div className="input-grid">
            <div>
              <label>Peso (kg)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={weight}
                onChange={e => setWeight(e.target.value)}
              />
            </div>
            <div>
              <label>Repetições</label>
              <input
                type="number"
                min="1"
                value={reps}
                onChange={e => setReps(e.target.value)}
              />
            </div>
          </div>

          <button className="primary-button" onClick={addSet}>
            + Adicionar série
          </button>

          <div className="sets-heading">
            <h3>Séries deste treino</h3>
            <span>{sets.length} séries</span>
          </div>

          {sets.length === 0 ? (
            <p className="empty">Ainda não adicionaste séries.</p>
          ) : (
            sets.map((item, index) => (
              <div className="set-row" key={item.id}>
                <span>Série {index + 1} · {item.name}</span>
                <strong>{item.weight} kg × {item.reps}</strong>
                <button
                  className="remove"
                  onClick={() => setSets(current =>
                    current.filter(set => set.id !== item.id)
                  )}
                >×</button>
              </div>
            ))
          )}

          <button
            className="finish-button"
            disabled={sets.length === 0}
            onClick={finishWorkout}
          >
            Guardar e terminar treino
          </button>
        </section>
      )}

      {tab === 'historico' && (
        <section className="panel">
          <p className="eyebrow">AS TUAS SESSÕES</p>
          <h2>Histórico de treinos</h2>
          {history.length === 0 ? (
            <p className="empty">Ainda não tens treinos guardados.</p>
          ) : history.map(session => (
            <article className="history-card" key={session.id}>
              <div className="history-top">
                <strong>{session.plan}</strong>
                <span>{new Date(session.date).toLocaleDateString('pt-PT')}</span>
              </div>
              {session.exercises.map(item => (
                <div className="history-exercise" key={item.id}>
                  <span>{item.name}</span>
                  <strong>{item.weight} kg × {item.reps}</strong>
                </div>
              ))}
            </article>
          ))}
        </section>
      )}

      {tab === 'evolucao' && (
        <section className="panel">
          <p className="eyebrow">ACOMPANHA O TEU PROGRESSO</p>
          <h2>A tua evolução</h2>
          {allExercises.length === 0 ? (
            <p className="empty">Regista treinos para começares a ver a evolução.</p>
          ) : (
            exercises.filter(name =>
              allExercises.some(item => item.name === name)
            ).map(name => {
              const entries = allExercises.filter(item => item.name === name);
              const max = Math.max(...entries.map(item => item.weight));
              return (
                <div className="progress-card" key={name}>
                  <div className="history-top">
                    <strong>{name}</strong>
                    <strong className="green">{max} kg</strong>
                  </div>
                  <div className="bar">
                    <div style={{
                      width: `${Math.max(4, max / bestWeight * 100)}%`
                    }} />
                  </div>
                  <small>{entries.length} registos</small>
                </div>
              );
            })
          )}
        </section>
      )}

      {tab === 'planos' && (
        <section className="panel">
          <p className="eyebrow">ORGANIZA A TUA ROTINA</p>
          <h2>Planos de treino</h2>
          {plans.map(item => (
            <button
              className="plan-card"
              key={item.name}
              onClick={() => {
                setPlan(item.name);
                setTab('treino');
              }}
            >
              <span>🏋️</span>
              <span>{item.name}</span>
              <span>›</span>
            </button>
          ))}
          <label>Criar novo plano</label>
          <input
            value={newPlan}
            onChange={e => setNewPlan(e.target.value)}
            placeholder="Ex.: Full Body"
          />
          <button className="primary-button" onClick={addPlan}>
            + Criar plano
          </button>
        </section>
      )}

      <footer>GYMTRACK · A TUA EVOLUÇÃO COMEÇA AQUI</footer>
    </main>
  );
}

export default App;
