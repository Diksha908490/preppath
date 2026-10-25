import { useEffect, useMemo, useState } from 'react'

const API = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')
const icons = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  book: <><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></>,
  target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  chart: <><path d="M3 3v18h18"/><path d="m7 16 4-5 4 3 5-7"/></>,
  arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  bolt: <path d="m13 2-9 12h7l-1 8 10-12h-7z"/>,
  shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></>,
  refresh: <><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M5 9a8 8 0 0114-2l1 5M4 12l1 5a8 8 0 0014-2"/></>,
  layers: <><path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
}
function Icon({ name, size = 20, ...props }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{icons[name]}</svg> }
function Brand() { return <div className="brand"><span className="brand-icon"><Icon name="layers" size={22}/></span><span>Prep<span className="brand-accent">Path</span><small>INTERVIEW PREPARATION</small></span></div> }
function formatName(name) { return name?.trim() || 'General' }

export default function App() {
  const [categories, setCategories] = useState([])
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState('dashboard')
  const [categoryId, setCategoryId] = useState('all')
  const [answers, setAnswers] = useState({})
  const [index, setIndex] = useState(0)
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)

  const loadData = async () => {
    setLoading(true); setError('')
    try {
      const [cats, qs] = await Promise.all([fetch(`${API}/categories/`), fetch(`${API}/questions/`)])
      if (!cats.ok || !qs.ok) throw new Error('Could not load questions from the server.')
      const [catData, qData] = await Promise.all([cats.json(), qs.json()])
      const asList = value => Array.isArray(value) ? value : (Array.isArray(value?.results) ? value.results : [])
      setCategories(asList(catData)); setQuestions(asList(qData))
    } catch (err) { setError(err.message + ' Please ensure the Django backend is running.') }
    finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])
  const filtered = useMemo(() => categoryId === 'all' ? questions : questions.filter(q => String(q.category) === String(categoryId)), [questions, categoryId])
  const current = filtered[index]
  const answered = filtered.filter(q => answers[q.id]).length
  const progress = filtered.length ? Math.round(answered / filtered.length * 100) : 0
  const beginQuiz = id => { setCategoryId(id); setAnswers({}); setIndex(0); setResult(null); setPage('quiz'); window.scrollTo(0, 0) }
  const goTo = target => { setPage(target); setMobileMenu(false); window.scrollTo(0, 0) }
  const submitQuiz = async () => {
    if (!filtered.length || answered !== filtered.length || submitting) return
    setSubmitting(true); setError('')
    try {
      const response = await fetch(`${API}/quiz/submit/`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: filtered.map(q => ({ question_id: q.id, selected_option: answers[q.id] })) }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Quiz submission failed.')
      setResult(data); setPage('results'); window.scrollTo(0, 0)
    } catch (err) { setError(err.message) }
    finally { setSubmitting(false) }
  }
  const selectCategory = id => { setCategoryId(id); goTo('questions') }
  const categoryName = id => categories.find(c => String(c.id) === String(id))?.name || 'General'
  const nav = [{ id: 'dashboard', label: 'Dashboard', icon: 'grid' }, { id: 'questions', label: 'Question Bank', icon: 'book' }, { id: 'quiz', label: 'Practice Quiz', icon: 'target' }, { id: 'results', label: 'My Results', icon: 'chart' }]
  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
      <Brand/>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation">{nav.map(item => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => item.id === 'quiz' ? beginQuiz('all') : goTo(item.id)}><Icon name={item.icon}/>{item.label}{page === item.id && <span className="active-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-help"><div className="help-icon"><Icon name="bolt" size={18}/></div><strong>Keep growing.</strong><p>Consistent practice builds interview confidence.</p><button onClick={() => beginQuiz('all')}>Start practicing <Icon name="arrow" size={15}/></button></div><div className="sidebar-footer">© 2026 PrepPath<br/>Built for better preparation</div></div>
    </aside>
    <div className="main-column">
      <header className="topbar"><button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation"><Icon name="menu"/></button><div className="breadcrumb">Workspace <Icon name="chevron" size={14}/> <strong>{nav.find(n => n.id === page)?.label}</strong></div><div className="top-actions"><span className="status-indicator"/><span className="top-status">Learning workspace</span><div className="avatar">P</div></div></header>
      <main className="content">
        {error && <div className="alert" role="alert"><span>{error}</span><button onClick={() => { setError(''); if (page !== 'quiz') loadData() }}>{page === 'quiz' ? 'Dismiss' : 'Retry'}</button></div>}
        {page === 'dashboard' && <>
          <div className="eyebrow"><span className="eyebrow-line"/> YOUR LEARNING SPACE</div>
          <section className="hero"><div className="hero-copy"><span className="hero-pill"><Icon name="bolt" size={14}/> PREPARE WITH PURPOSE</span><h1>Every great career<br/>starts with <em>preparation.</em></h1><p>Build confidence, sharpen your technical skills, and get interview-ready — one question at a time.</p><button className="primary-button light" onClick={() => beginQuiz('all')}>Start a practice quiz <Icon name="arrow" size={18}/></button></div><div className="hero-visual" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-graphic"><Icon name="target" size={66}/><span className="sparkle sparkle-one">✦</span><span className="sparkle sparkle-two">✧</span></div><div className="floating-tag"><Icon name="check" size={16}/> Learn. Practice. Succeed.</div></div></section>
          <div className="section-heading"><div><h2>Your learning overview</h2><p>Everything you need to get started</p></div></div>
          <div className="stats-grid"><div className="stat-card"><div className="stat-icon purple"><Icon name="layers"/></div><div className="stat-value">{loading ? '—' : categories.length}</div><div className="stat-label">Topic categories</div><span className="stat-caption">Explore your subjects</span></div><div className="stat-card"><div className="stat-icon blue"><Icon name="book"/></div><div className="stat-value">{loading ? '—' : questions.length}</div><div className="stat-label">Practice questions</div><span className="stat-caption">Ready to solve</span></div><div className="stat-card"><div className="stat-icon green"><Icon name="target"/></div><div className="stat-value">{result ? `${result.percentage}%` : '—'}</div><div className="stat-label">Latest quiz score</div><span className="stat-caption">From this session</span></div></div>
          <div className="section-heading spaced"><div><h2>Explore by category</h2><p>Choose a subject and start learning</p></div><button className="text-link" onClick={() => selectCategory('all')}>View all questions <Icon name="arrow" size={16}/></button></div>
          <div className="category-grid">{categories.length ? categories.map((cat, i) => <button className="category-card" key={cat.id} onClick={() => selectCategory(cat.id)}><span className={`category-symbol tone-${i % 4}`}><Icon name={['book','bolt','layers','target'][i % 4]} size={23}/></span><strong>{formatName(cat.name)}</strong><small>{questions.filter(q => String(q.category) === String(cat.id)).length} questions available</small><span className="category-arrow"><Icon name="arrow" size={17}/></span></button>) : <div className="empty-state full">{loading ? 'Loading categories…' : 'No categories yet. Add categories in Django Admin to get started.'}</div>}</div>
          <section className="tip-banner"><div className="tip-icon"><Icon name="shield" size={23}/></div><div><strong>Small steps. Stronger skills.</strong><p>Practice regularly and review what you learn to make real progress.</p></div><button onClick={() => beginQuiz('all')}>Practice now <Icon name="arrow" size={16}/></button></section>
        </>}
        {page === 'questions' && <><div className="page-heading"><div className="eyebrow">QUESTION LIBRARY</div><h1>Explore questions</h1><p>Browse interview questions by category and practice at your own pace.</p></div><div className="toolbar"><label htmlFor="category-select">Filter by category</label><select id="category-select" value={categoryId} onChange={e => setCategoryId(e.target.value)}><option value="all">All categories</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select><span>{filtered.length} questions</span></div><div className="question-list">{filtered.length ? filtered.map((q, i) => <article className="question-row" key={q.id}><div className="question-number">{String(i + 1).padStart(2, '0')}</div><div><span className="topic-tag">{categoryName(q.category)}</span><h3>{q.text}</h3><p>Multiple choice · 4 options</p></div></article>) : <div className="empty-state">{loading ? 'Loading questions…' : 'No questions found in this category.'}</div>}</div><div className="action-strip"><div><strong>Ready to test yourself?</strong><p>Take a quiz using these questions.</p></div><button className="primary-button" disabled={!filtered.length} onClick={() => beginQuiz(categoryId)}>Start quiz <Icon name="arrow" size={17}/></button></div></>}
        {page === 'quiz' && <><div className="page-heading"><div className="eyebrow">PRACTICE SESSION</div><h1>Technical interview quiz</h1><p>Select one answer for each question, then submit to see your score.</p></div>{filtered.length ? <div className="quiz-layout"><div className="quiz-main"><div className="quiz-progress-top"><span>Question {index + 1} of {filtered.length}</span><span>{progress}% completed</span></div><div className="progress-track"><div style={{width:`${progress}%`}}/></div><div className="quiz-card"><span className="topic-tag">{categoryName(current.category)}</span><h2>{current.text}</h2><div className="options">{['a','b','c','d'].map((key, i) => { const letter = key.toUpperCase(); return <button key={key} className={`option ${answers[current.id] === letter ? 'selected' : ''}`} onClick={() => setAnswers(prev => ({...prev, [current.id]: letter}))}><span className="option-letter">{letter}</span><span>{current[`option_${key}`]}</span><span className="option-check">{answers[current.id] === letter && <Icon name="check" size={16}/>}</span></button> })}</div></div><div className="quiz-controls"><button className="secondary-button" disabled={index === 0} onClick={() => setIndex(i => i - 1)}>Previous</button>{index < filtered.length - 1 ? <button className="primary-button" onClick={() => setIndex(i => i + 1)}>Next question <Icon name="arrow" size={16}/></button> : <button className="primary-button" disabled={answered !== filtered.length || submitting} onClick={submitQuiz}>{submitting ? 'Submitting…' : 'Submit quiz'} <Icon name="check" size={16}/></button>}</div></div><aside className="quiz-side"><div className="side-card"><h3>Question navigator</h3><p>{answered} of {filtered.length} answered</p><div className="question-dots">{filtered.map((q, i) => <button key={q.id} aria-label={`Go to question ${i+1}`} className={`${index === i ? 'current' : ''} ${answers[q.id] ? 'done' : ''}`} onClick={() => setIndex(i)}>{i+1}</button>)}</div><div className="legend"><span><i className="legend-done"/> Answered</span><span><i className="legend-pending"/> Unanswered</span></div></div><div className="side-note"><Icon name="clock" size={20}/><p>Take your time. There is no time limit for this practice quiz.</p></div></aside></div> : <div className="empty-state">No questions available for this quiz. <button onClick={() => goTo('questions')}>Browse questions</button></div>}</>}
        {page === 'results' && <><div className="page-heading"><div className="eyebrow">YOUR PERFORMANCE</div><h1>Quiz results</h1><p>Every practice session brings you one step closer to your goal.</p></div>{result ? <div className="results-wrap"><div className="results-card"><div className="result-medal"><Icon name="check" size={36}/></div><span className="result-kicker">PRACTICE COMPLETED</span><h2>Great work showing up!</h2><p>Here’s how you performed in your latest quiz.</p><div className="score-ring" style={{'--score': `${result.percentage}%`}}><div><strong>{result.percentage}%</strong><span>Your score</span></div></div><div className="result-metrics"><div><strong>{result.score}</strong><span>Correct answers</span></div><div><strong>{result.total_questions - result.score}</strong><span>Incorrect answers</span></div><div><strong>{result.total_questions}</strong><span>Total questions</span></div></div><div className="result-buttons"><button className="primary-button" onClick={() => beginQuiz(categoryId)}><Icon name="refresh" size={17}/> Try again</button><button className="secondary-button" onClick={() => goTo('dashboard')}>Back to dashboard</button></div></div></div> : <div className="empty-state"><Icon name="chart" size={34}/><h3>No results yet</h3><p>Complete a practice quiz to see your score here. Previous attempts are not loaded in this version.</p><button className="primary-button" onClick={() => beginQuiz('all')}>Take a quiz <Icon name="arrow" size={16}/></button></div>}</>}
      </main>
      <footer className="footer"><span>PrepPath · Online Interview Preparation Platform</span><span>Learn with clarity. Grow with confidence.</span></footer>
    </div>
  </div>
}
