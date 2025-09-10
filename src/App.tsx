import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { SimController } from './simulation'
import type { SimulationState } from './simulation'

function App() {
  const sim = useMemo(() => new SimController(), [])
  const [state, setState] = useState<SimulationState | null>(null)
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('fastfood-customer-interval')
    return saved ? Number(saved) : 1000
  })
  const [cook, setCook] = useState(() => {
    const saved = localStorage.getItem('fastfood-cook-interval')
    return saved ? Number(saved) : 1500
  })
  const [serve, setServe] = useState(() => {
    const saved = localStorage.getItem('fastfood-serve-interval')
    return saved ? Number(saved) : 1000
  })
  const [logs, setLogs] = useState<string[]>([])
  const [errors, setErrors] = useState<string[]>([])

  useEffect(() => {
    sim.onSnapshot(setState)
    sim.onLog((line) => setLogs((l) => [line, ...l].slice(0, 200)))
  }, [sim])

  const validateIntervals = () => {
    const newErrors: string[] = []
    if (customer < 100) newErrors.push('Интервал прихода клиентов должен быть ≥ 100мс')
    if (cook < 100) newErrors.push('Интервал готовки должен быть ≥ 100мс')
    if (serve < 100) newErrors.push('Интервал выдачи должен быть ≥ 100мс')
    if (customer > 30000) newErrors.push('Интервал прихода клиентов должен быть ≤ 30000мс')
    if (cook > 30000) newErrors.push('Интервал готовки должен быть ≤ 30000мс')
    if (serve > 30000) newErrors.push('Интервал выдачи должен быть ≤ 30000мс')
    setErrors(newErrors)
    return newErrors.length === 0
  }

  const start = () => {
    if (!validateIntervals()) return
    localStorage.setItem('fastfood-customer-interval', customer.toString())
    localStorage.setItem('fastfood-cook-interval', cook.toString())
    localStorage.setItem('fastfood-serve-interval', serve.toString())
    sim.start({ customerIntervalMs: customer, cookIntervalMs: cook, serveIntervalMs: serve })
  }
  const stop = () => sim.stop()
  const reset = () => {
    sim.reset()
    setLogs([])
  }
  
  const resetToDefaults = () => {
    setCustomer(1000)
    setCook(1500)
    setServe(1000)
    validateIntervals()
  }

  return (
    <div style={{ 
      padding: 20, 
      display: 'grid', 
      gap: 16, 
      background: '#f8f9fa',
      minHeight: '100vh',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ 
          margin: 0, 
          fontSize: 32, 
          fontWeight: 700, 
          color: '#1976d2',
          textShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          🍔 Fast Food Simulator
        </h1>
        {state?.running && (
          <div style={{
            marginTop: 8,
            padding: '4px 12px',
            background: '#4caf50',
            color: 'white',
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
            display: 'inline-block',
            animation: 'pulse 2s infinite'
          }}>
            🔴 LIVE - Обновления в реальном времени
          </div>
        )}
      </div>

      <div style={{ 
        display: 'flex', 
        gap: 16, 
        alignItems: 'center', 
        flexWrap: 'wrap',
        padding: 20,
        background: 'white',
        borderRadius: 12,
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        border: '1px solid #e0e0e0'
      }}>
        <div style={{ 
          width: '100%', 
          marginBottom: 16, 
          padding: '20px 24px', 
          background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)', 
          borderRadius: 12, 
          border: '2px solid #2196f3',
          fontSize: 14,
          fontWeight: 600,
          boxShadow: '0 4px 12px rgba(33, 150, 243, 0.2)',
          color: '#0d47a1',
          textShadow: '0 1px 2px rgba(255,255,255,0.8)'
        }}>
          <strong style={{ fontSize: 16, display: 'block', marginBottom: 12 }}>💡 Как работают тайминги:</strong>
          <ul style={{ margin: '0', paddingLeft: 24, opacity: 0.9, lineHeight: 1.6 }}>
            <li style={{ marginBottom: 6 }}><strong>Приход клиентов:</strong> каждые X мс появляется новый клиент</li>
            <li style={{ marginBottom: 6 }}><strong>Готовка:</strong> каждый заказ готовится X мс на кухне</li>
            <li><strong>Выдача:</strong> готовые заказы выдаются каждые X мс</li>
          </ul>
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, fontWeight: 500 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>👥 Приход клиентов</span>
            <span style={{ fontSize: 12, opacity: 0.7, fontWeight: 400 }}>(мс)</span>
          </div>
          <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 4 }}>
            Интервал между появлением новых клиентов
            <br />
            <span style={{ fontSize: 10, opacity: 0.8 }}>
              💡 Примеры: 500мс = быстро, 2000мс = медленно
            </span>
          </div>
          <input 
            type="number" 
            value={customer} 
            onChange={e => {
              setCustomer(Number(e.target.value))
              validateIntervals()
            }}
            min="100" 
            max="30000"
            style={{ 
              border: errors.some(e => e.includes('прихода')) ? '2px solid #f44336' : '1px solid #ddd',
              borderRadius: 6,
              padding: '8px 12px',
              fontSize: 14,
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
          />
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            <button 
              type="button"
              onClick={() => setCustomer(500)}
              style={{ 
                padding: '8px 12px', 
                fontSize: 11, 
                fontWeight: 600,
                background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)', 
                border: '2px solid #1976d2', 
                borderRadius: 8, 
                cursor: 'pointer',
                color: '#0d47a1',
                boxShadow: '0 2px 4px rgba(25, 118, 210, 0.2)',
                transition: 'all 0.2s ease',
                textShadow: '0 1px 2px rgba(255,255,255,0.8)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)'
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(25, 118, 210, 0.3)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(25, 118, 210, 0.2)'
              }}
            >
              Быстро (500мс)
            </button>
            <button 
              type="button"
              onClick={() => setCustomer(1000)}
              style={{ 
                padding: '8px 12px', 
                fontSize: 11, 
                fontWeight: 600,
                background: 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)', 
                border: '2px solid #4caf50', 
                borderRadius: 8, 
                cursor: 'pointer',
                color: '#1b5e20',
                boxShadow: '0 2px 4px rgba(76, 175, 80, 0.2)',
                transition: 'all 0.2s ease',
                textShadow: '0 1px 2px rgba(255,255,255,0.8)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)'
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(76, 175, 80, 0.3)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(76, 175, 80, 0.2)'
              }}
            >
              Норма (1000мс)
            </button>
            <button 
              type="button"
              onClick={() => setCustomer(2000)}
              style={{ 
                padding: '8px 12px', 
                fontSize: 11, 
                fontWeight: 600,
                background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)', 
                border: '2px solid #ff9800', 
                borderRadius: 8, 
                cursor: 'pointer',
                color: '#e65100',
                boxShadow: '0 2px 4px rgba(255, 152, 0, 0.2)',
                transition: 'all 0.2s ease',
                textShadow: '0 1px 2px rgba(255,255,255,0.8)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)'
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(255, 152, 0, 0.3)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(255, 152, 0, 0.2)'
              }}
            >
              Медленно (2000мс)
            </button>
          </div>
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, fontWeight: 500 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>👨‍🍳 Готовка заказа</span>
            <span style={{ fontSize: 12, opacity: 0.7, fontWeight: 400 }}>(мс)</span>
          </div>
          <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 4 }}>
            Время приготовления одного заказа на кухне
            <br />
            <span style={{ fontSize: 10, opacity: 0.8 }}>
              💡 Примеры: 1000мс = быстро, 3000мс = медленно
            </span>
          </div>
          <input 
            type="number" 
            value={cook} 
            onChange={e => {
              setCook(Number(e.target.value))
              validateIntervals()
            }}
            min="100" 
            max="30000"
            style={{ 
              border: errors.some(e => e.includes('готовки')) ? '2px solid #f44336' : '1px solid #ddd',
              borderRadius: 6,
              padding: '8px 12px',
              fontSize: 14,
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
          />
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            <button 
              type="button"
              onClick={() => setCook(1000)}
              style={{ 
                padding: '8px 12px', 
                fontSize: 11, 
                fontWeight: 600,
                background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)', 
                border: '2px solid #1976d2', 
                borderRadius: 8, 
                cursor: 'pointer',
                color: '#0d47a1',
                boxShadow: '0 2px 4px rgba(25, 118, 210, 0.2)',
                transition: 'all 0.2s ease',
                textShadow: '0 1px 2px rgba(255,255,255,0.8)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)'
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(25, 118, 210, 0.3)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(25, 118, 210, 0.2)'
              }}
            >
              Быстро (1000мс)
            </button>
            <button 
              type="button"
              onClick={() => setCook(1500)}
              style={{ 
                padding: '8px 12px', 
                fontSize: 11, 
                fontWeight: 600,
                background: 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)', 
                border: '2px solid #4caf50', 
                borderRadius: 8, 
                cursor: 'pointer',
                color: '#1b5e20',
                boxShadow: '0 2px 4px rgba(76, 175, 80, 0.2)',
                transition: 'all 0.2s ease',
                textShadow: '0 1px 2px rgba(255,255,255,0.8)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)'
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(76, 175, 80, 0.3)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(76, 175, 80, 0.2)'
              }}
            >
              Норма (1500мс)
            </button>
            <button 
              type="button"
              onClick={() => setCook(3000)}
              style={{ 
                padding: '8px 12px', 
                fontSize: 11, 
                fontWeight: 600,
                background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)', 
                border: '2px solid #ff9800', 
                borderRadius: 8, 
                cursor: 'pointer',
                color: '#e65100',
                boxShadow: '0 2px 4px rgba(255, 152, 0, 0.2)',
                transition: 'all 0.2s ease',
                textShadow: '0 1px 2px rgba(255,255,255,0.8)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)'
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(255, 152, 0, 0.3)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(255, 152, 0, 0.2)'
              }}
            >
              Медленно (3000мс)
            </button>
          </div>
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, fontWeight: 500 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>🍔 Выдача заказа</span>
            <span style={{ fontSize: 12, opacity: 0.7, fontWeight: 400 }}>(мс)</span>
          </div>
          <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 4 }}>
            Время на выдачу готового заказа клиенту
            <br />
            <span style={{ fontSize: 10, opacity: 0.8 }}>
              💡 Примеры: 500мс = быстро, 2000мс = медленно
            </span>
          </div>
          <input 
            type="number" 
            value={serve} 
            onChange={e => {
              setServe(Number(e.target.value))
              validateIntervals()
            }}
            min="100" 
            max="30000"
            style={{ 
              border: errors.some(e => e.includes('выдачи')) ? '2px solid #f44336' : '1px solid #ddd',
              borderRadius: 6,
              padding: '8px 12px',
              fontSize: 14,
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
          />
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            <button 
              type="button"
              onClick={() => setServe(500)}
              style={{ 
                padding: '8px 12px', 
                fontSize: 11, 
                fontWeight: 600,
                background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)', 
                border: '2px solid #1976d2', 
                borderRadius: 8, 
                cursor: 'pointer',
                color: '#0d47a1',
                boxShadow: '0 2px 4px rgba(25, 118, 210, 0.2)',
                transition: 'all 0.2s ease',
                textShadow: '0 1px 2px rgba(255,255,255,0.8)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)'
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(25, 118, 210, 0.3)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(25, 118, 210, 0.2)'
              }}
            >
              Быстро (500мс)
            </button>
            <button 
              type="button"
              onClick={() => setServe(1000)}
              style={{ 
                padding: '8px 12px', 
                fontSize: 11, 
                fontWeight: 600,
                background: 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)', 
                border: '2px solid #4caf50', 
                borderRadius: 8, 
                cursor: 'pointer',
                color: '#1b5e20',
                boxShadow: '0 2px 4px rgba(76, 175, 80, 0.2)',
                transition: 'all 0.2s ease',
                textShadow: '0 1px 2px rgba(255,255,255,0.8)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)'
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(76, 175, 80, 0.3)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(76, 175, 80, 0.2)'
              }}
            >
              Норма (1000мс)
            </button>
            <button 
              type="button"
              onClick={() => setServe(2000)}
              style={{ 
                padding: '8px 12px', 
                fontSize: 11, 
                fontWeight: 600,
                background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)', 
                border: '2px solid #ff9800', 
                borderRadius: 8, 
                cursor: 'pointer',
                color: '#e65100',
                boxShadow: '0 2px 4px rgba(255, 152, 0, 0.2)',
                transition: 'all 0.2s ease',
                textShadow: '0 1px 2px rgba(255,255,255,0.8)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)'
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(255, 152, 0, 0.3)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(255, 152, 0, 0.2)'
              }}
            >
              Медленно (2000мс)
            </button>
          </div>
        </label>
        <button 
          onClick={start} 
          disabled={errors.length > 0 || state?.running}
          style={{
            padding: '12px 24px',
            fontSize: 16,
            fontWeight: 600,
            background: state?.running ? '#4caf50' : '#1976d2',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            cursor: errors.length > 0 || state?.running ? 'not-allowed' : 'pointer',
            opacity: errors.length > 0 || state?.running ? 0.6 : 1,
            transition: 'all 0.2s',
            minWidth: 120
          }}
        >
          {state?.running ? '🟢 Запущено' : '▶️ Старт'}
        </button>
        <button 
          onClick={stop} 
          disabled={!state?.running}
          style={{
            padding: '12px 24px',
            fontSize: 16,
            fontWeight: 600,
            background: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            cursor: !state?.running ? 'not-allowed' : 'pointer',
            opacity: !state?.running ? 0.6 : 1,
            transition: 'all 0.2s',
            minWidth: 120
          }}
        >
          ⏹️ Стоп
        </button>
        <button 
          onClick={reset}
          style={{
            padding: '12px 24px',
            fontSize: 16,
            fontWeight: 600,
            background: '#ff9800',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            cursor: 'pointer',
            transition: 'all 0.2s',
            minWidth: 120
          }}
        >
          🔄 Сброс
        </button>
        <button 
          onClick={resetToDefaults}
          style={{
            padding: '12px 24px',
            fontSize: 16,
            fontWeight: 600,
            background: '#9c27b0',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            cursor: 'pointer',
            transition: 'all 0.2s',
            minWidth: 120
          }}
        >
          ⚙️ По умолчанию
        </button>
      </div>

      {errors.length > 0 && (
        <div style={{ background: '#ffebee', border: '1px solid #f44336', borderRadius: 4, padding: 8 }}>
          <strong style={{ color: '#d32f2f' }}>Ошибки валидации:</strong>
          <ul style={{ margin: 4, paddingLeft: 20 }}>
            {errors.map((error, i) => <li key={i} style={{ color: '#d32f2f' }}>{error}</li>)}
          </ul>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        <Panel title="📋 Очередь заказов">
          <Stat label="Клиентов в очереди" value={state?.queues.orderLine ?? 0} />
          <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
            Клиенты ждут возможности заказать
          </div>
          {state?.running && (
            <div style={{ 
              marginTop: 12, 
              padding: '12px 16px', 
              background: 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)', 
              borderRadius: 8, 
              fontSize: 13,
              fontWeight: 600,
              border: '2px solid #4caf50',
              color: '#1b5e20',
              boxShadow: '0 2px 6px rgba(76, 175, 80, 0.2)',
              textShadow: '0 1px 2px rgba(255,255,255,0.8)'
            }}>
              🟢 Активно: новые клиенты каждые {customer}мс
            </div>
          )}
        </Panel>
        <Panel title="👨‍🍳 Кухня">
          <Stat label="Готовится сейчас" value={state?.queues.currentCookingId ? `#${state.queues.currentCookingId}` : 'Нет'} />
          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ 
              padding: '12px',
              background: 'rgba(25, 118, 210, 0.03)',
              borderRadius: 8,
              border: '1px solid rgba(25, 118, 210, 0.1)'
            }}>
              <span style={{ 
                opacity: 0.9, 
                fontSize: 13, 
                fontWeight: 600,
                color: '#1565c0',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                display: 'block',
                marginBottom: 8
              }}>В очереди на готовку</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', minHeight: 32 }}>
                {state?.queues.kitchenQueue?.length === 0 ? (
                  <span style={{ 
                    opacity: 0.6, 
                    fontSize: 13, 
                    fontStyle: 'italic',
                    color: '#666',
                    padding: '8px 12px',
                    background: 'rgba(0,0,0,0.05)',
                    borderRadius: 6,
                    border: '1px dashed #ccc'
                  }}>Пусто</span>
                ) : (
                  state?.queues.kitchenQueue?.map((id, index) => (
                    <span 
                      key={id} 
                      style={{ 
                        border: id === state?.queues.currentCookingId ? '2px solid #ff9800' : '2px solid #1976d2', 
                        borderRadius: 16, 
                        padding: '6px 12px', 
                        fontSize: 12,
                        background: id === state?.queues.currentCookingId 
                          ? 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)'
                          : 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                        color: id === state?.queues.currentCookingId ? '#e65100' : '#0d47a1',
                        fontWeight: 700,
                        animation: `fadeIn 0.3s ease-in-out ${index * 0.1}s both`,
                        boxShadow: id === state?.queues.currentCookingId 
                          ? '0 2px 4px rgba(255, 152, 0, 0.3)'
                          : '0 2px 4px rgba(25, 118, 210, 0.2)',
                        textShadow: '0 1px 2px rgba(255,255,255,0.8)'
                      }}
                    >
                      {id === state?.queues.currentCookingId ? '🔥' : '⏳'} #{id}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
            Заказы готовятся по {cook}мс каждый
          </div>
          {state?.running && (
            <div style={{ 
              marginTop: 12, 
              padding: '12px 16px', 
              background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)', 
              borderRadius: 8, 
              fontSize: 13,
              fontWeight: 600,
              border: '2px solid #ff9800',
              color: '#e65100',
              boxShadow: '0 2px 6px rgba(255, 152, 0, 0.2)',
              textShadow: '0 1px 2px rgba(255,255,255,0.8)'
            }}>
              🔥 Активно: готовка каждые {cook}мс
            </div>
          )}
        </Panel>
        <Panel title="🍔 Выдача">
          <Stat label="Следующий к выдаче" value={state?.queues.currentServingId ? `#${state.queues.currentServingId}` : 'Нет'} />
          <List label="Готовы к выдаче" items={state?.queues.pickupQueue ?? []} />
          <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
            Выдача каждые {serve}мс
          </div>
          {state?.running && (
            <div style={{ 
              marginTop: 12, 
              padding: '12px 16px', 
              background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)', 
              borderRadius: 8, 
              fontSize: 13,
              fontWeight: 600,
              border: '2px solid #2196f3',
              color: '#0d47a1',
              boxShadow: '0 2px 6px rgba(33, 150, 243, 0.2)',
              textShadow: '0 1px 2px rgba(255,255,255,0.8)'
            }}>
              🍔 Активно: выдача каждые {serve}мс
            </div>
          )}
        </Panel>
      </div>

      <Panel title="📊 Метрики производительности">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 16 }}>
          <Stat label="Создано заказов" value={state?.metrics.totalCreated ?? 0} />
          <Stat label="Готово заказов" value={state?.metrics.totalReady ?? 0} />
          <Stat label="Выдано заказов" value={state?.metrics.totalPicked ?? 0} />
          <Stat label="В работе (WIP)" value={state?.metrics.wip ?? 0} />
          <Stat label="Среднее время (мс)" value={state?.metrics.avgLeadTimeMs ?? 0} />
          <Stat label="Throughput (заказов/мин)" value={state?.metrics.totalPicked ? Math.round((state.metrics.totalPicked / (Date.now() - (state.metrics.totalCreated > 0 ? Date.now() - 60000 : Date.now())) * 60000)) : 0} />
        </div>
        <div style={{ 
          marginTop: 16, 
          padding: '16px 20px', 
          background: state?.running 
            ? 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)' 
            : 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)', 
          borderRadius: 12, 
          fontSize: 14,
          fontWeight: 600,
          border: state?.running ? '2px solid #4caf50' : '2px solid #f44336',
          color: state?.running ? '#1b5e20' : '#c62828',
          boxShadow: state?.running 
            ? '0 4px 12px rgba(76, 175, 80, 0.2)' 
            : '0 4px 12px rgba(244, 67, 54, 0.2)',
          textShadow: '0 1px 2px rgba(255,255,255,0.8)'
        }}>
          <strong style={{ fontSize: 16 }}>Статус:</strong> {state?.running ? '🟢 Симуляция активна' : '🔴 Симуляция остановлена'}
          {state?.running && (
            <div style={{ marginTop: 8, fontSize: 13, opacity: 0.9 }}>
              Клиенты приходят каждые {customer}мс • Готовка {cook}мс • Выдача {serve}мс
            </div>
          )}
        </div>
      </Panel>

      <Panel title="📝 Логи событий (последние 200)">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 12, opacity: 0.7 }}>Показывается {logs.length} последних событий</span>
          <button 
            onClick={() => setLogs([])} 
            style={{ padding: '4px 8px', fontSize: 12, background: '#f44336', color: 'white', border: 'none', borderRadius: 4 }}
          >
            Очистить
          </button>
        </div>
        <pre style={{ 
          maxHeight: 240, 
          overflow: 'auto', 
          background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)', 
          color: '#00ff88', 
          padding: '16px 20px', 
          fontSize: 12, 
          lineHeight: 1.6,
          borderRadius: 8,
          border: '2px solid #333',
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.3)',
          fontFamily: 'Monaco, "Cascadia Code", "Fira Code", monospace',
          textShadow: '0 0 4px rgba(0, 255, 136, 0.3)'
        }}>
          {logs.length > 0 ? logs.join('\n') : 'Логи появятся после запуска симуляции...'}
        </pre>
      </Panel>
    </div>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ 
      border: '2px solid #1976d2', 
      borderRadius: 12, 
      padding: 20, 
      background: 'linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)',
      boxShadow: '0 4px 12px rgba(25, 118, 210, 0.15)',
      transition: 'all 0.3s ease',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 4,
        background: 'linear-gradient(90deg, #1976d2, #42a5f5, #1976d2)'
      }} />
      <h3 style={{ 
        margin: '8px 0 16px 0', 
        fontSize: 18, 
        fontWeight: 700, 
        color: '#1976d2',
        textShadow: '0 1px 2px rgba(0,0,0,0.1)'
      }}>{title}</h3>
      {children}
    </section>
  )
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div style={{ 
      display: 'grid', 
      gap: 6, 
      textAlign: 'center',
      padding: '12px 8px',
      background: 'rgba(25, 118, 210, 0.05)',
      borderRadius: 8,
      border: '1px solid rgba(25, 118, 210, 0.2)'
    }}>
      <span style={{ 
        opacity: 0.8, 
        fontSize: 13, 
        fontWeight: 600,
        color: '#1565c0',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}>{label}</span>
      <strong style={{ 
        fontSize: 28, 
        color: '#0d47a1', 
        fontWeight: 800,
        transition: 'all 0.2s ease-in-out',
        animation: typeof value === 'number' && value > 0 ? 'pulse 0.3s ease-in-out' : 'none',
        textShadow: '0 1px 3px rgba(0,0,0,0.2)'
      }}>{value}</strong>
    </div>
  )
}

function List({ label, items }: { label: string; items: Array<number> }) {
  return (
    <div style={{ 
      display: 'grid', 
      gap: 8,
      padding: '12px',
      background: 'rgba(25, 118, 210, 0.03)',
      borderRadius: 8,
      border: '1px solid rgba(25, 118, 210, 0.1)'
    }}>
      <span style={{ 
        opacity: 0.9, 
        fontSize: 13, 
        fontWeight: 600,
        color: '#1565c0',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}>{label}</span>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', minHeight: 32 }}>
        {items.length === 0 ? (
          <span style={{ 
            opacity: 0.6, 
            fontSize: 13, 
            fontStyle: 'italic',
            color: '#666',
            padding: '8px 12px',
            background: 'rgba(0,0,0,0.05)',
            borderRadius: 6,
            border: '1px dashed #ccc'
          }}>Пусто</span>
        ) : (
          items.map((id, index) => (
            <span 
              key={id} 
              style={{ 
                border: '2px solid #1976d2', 
                borderRadius: 16, 
                padding: '6px 12px', 
                fontSize: 12,
                background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                color: '#0d47a1',
                fontWeight: 700,
                animation: `fadeIn 0.3s ease-in-out ${index * 0.1}s both`,
                boxShadow: '0 2px 4px rgba(25, 118, 210, 0.2)',
                textShadow: '0 1px 2px rgba(255,255,255,0.8)'
              }}
            >
              #{id}
            </span>
          ))
        )}
      </div>
    </div>
  )
}

export default App
