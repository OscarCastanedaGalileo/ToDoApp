import { useState, useEffect } from 'react';
import './App.css';

const STORAGE_KEY = 'todoapp_tareas_v1';

const TIPOS_TAREA = [
  { id: 'trabajo', etiqueta: 'Trabajo' },
  { id: 'casa', etiqueta: 'Casa' },
  { id: 'negocios', etiqueta: 'Negocios' },
];

export default function App() {
  const [vista, setVista] = useState('inicio');
  const [filtroEstado, setFiltroEstado] = useState('pendientes');
  const [tareaSeleccionadaId, setTareaSeleccionadaId] = useState(null);

  // Carga inicial desde el almacenamiento persistente del dispositivo
  const [tareas, setTareas] = useState(() => {
    try {
      const guardadas = localStorage.getItem(STORAGE_KEY);
      return guardadas ? JSON.parse(guardadas) : [];
    } catch {
      return [];
    }
  });

  // Estados del formulario de nueva tarea
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tipo, setTipo] = useState('trabajo');
  const [errorFormulario, setErrorFormulario] = useState('');

  // Sincronización automática en el almacenamiento del teléfono
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tareas));
    } catch {
      // Ignorar si el almacenamiento está restringido
    }
  }, [tareas]);

  const totalPendientes = tareas.filter((t) => !t.completada).length;
  const totalCompletadas = tareas.filter((t) => t.completada).length;

  const contarPorTipo = (tipoId) =>
    tareas.filter((t) => t.tipo === tipoId && !t.completada).length;

  const agregarTarea = (e) => {
    e.preventDefault();
    const nombreLimpio = nombre.trim();
    const descripcionLimpia = descripcion.trim();

    if (!nombreLimpio || !descripcionLimpia) {
      setErrorFormulario('Completa el nombre y la descripción de la tarea.');
      return;
    }

    const nuevaTarea = {
      id: Date.now().toString(),
      nombre: nombreLimpio,
      descripcion: descripcionLimpia,
      tipo,
      completada: false,
      fechaCreacion: new Date().toLocaleDateString('es-GT', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    setTareas((prev) => [nuevaTarea, ...prev]);
    setNombre('');
    setDescripcion('');
    setTipo('trabajo');
    setErrorFormulario('');
    setFiltroEstado('pendientes');
    setVista('lista');
  };

  const alternarCompletada = (id) => {
    setTareas((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completada: !t.completada } : t))
    );
  };

  const eliminarTarea = (id) => {
    setTareas((prev) => prev.filter((t) => t.id !== id));
    if (tareaSeleccionadaId === id) {
      setTareaSeleccionadaId(null);
      setVista('lista');
    }
  };

  const abrirDetalle = (id) => {
    setTareaSeleccionadaId(id);
    setVista('detalle');
  };

  const tareasFiltradas = tareas.filter((t) => {
    if (filtroEstado === 'pendientes') return !t.completada;
    if (filtroEstado === 'completadas') return t.completada;
    return true;
  });

  const tareaActual = tareas.find((t) => t.id === tareaSeleccionadaId) || null;

  const obtenerEtiquetaTipo = (tipoId) =>
    TIPOS_TAREA.find((item) => item.id === tipoId)?.etiqueta || 'Trabajo';

  return (
    <div className="app-shell">
      {/* Encabezado Superior */}
      <header className="app-header">
        {vista === 'detalle' || vista === 'agregar' ? (
          <button
            type="button"
            className="btn-header-back"
            onClick={() => setVista(vista === 'detalle' ? 'lista' : 'inicio')}
          >
            ← Volver
          </button>
        ) : (
          <span className="header-spacer" />
        )}

        <h1 className="header-title">
          {vista === 'inicio' && 'ToDoApp'}
          {vista === 'agregar' && 'Agregar Tarea'}
          {vista === 'lista' && 'Lista de Tareas'}
          {vista === 'detalle' && 'Detalles de Tarea'}
        </h1>

        <span className="header-spacer" />
      </header>

      {/* Contenido Principal */}
      <main className="app-content">
        {/* 1. PANTALLA DE INICIO */}
        {vista === 'inicio' && (
          <section className="vista-inicio">
            <div className="banner-bienvenida">
              <h2>Resumen de Tareas</h2>
              <p>Organiza tus pendientes de trabajo, casa y negocios.</p>
            </div>

            <div className="grid-resumen">
              <div
                className="card-contador pendiente"
                onClick={() => {
                  setFiltroEstado('pendientes');
                  setVista('lista');
                }}
              >
                <span className="numero-contador">{totalPendientes}</span>
                <span className="label-contador">Pendientes</span>
              </div>

              <div
                className="card-contador completada"
                onClick={() => {
                  setFiltroEstado('completadas');
                  setVista('lista');
                }}
              >
                <span className="numero-contador">{totalCompletadas}</span>
                <span className="label-contador">Completadas</span>
              </div>
            </div>

            <div className="card-categorias">
              <h3>Pendientes por categoría</h3>
              <div className="lista-categorias-resumen">
                {TIPOS_TAREA.map((cat) => (
                  <div key={cat.id} className="fila-categoria">
                    <span className={`badge-tipo ${cat.id}`}>{cat.etiqueta}</span>
                    <strong>{contarPorTipo(cat.id)} pendientes</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="acciones-inicio">
              <button
                type="button"
                className="btn-primario"
                onClick={() => {
                  setErrorFormulario('');
                  setVista('agregar');
                }}
              >
                + Agregar Nueva Tarea
              </button>
              <button
                type="button"
                className="btn-secundario"
                onClick={() => setVista('lista')}
              >
                Ver Lista de Tareas ({tareas.length})
              </button>
            </div>
          </section>
        )}

        {/* 2. PANTALLA AGREGAR TAREA */}
        {vista === 'agregar' && (
          <form className="form-tarea" onSubmit={agregarTarea}>
            {errorFormulario && <p className="alerta-error">{errorFormulario}</p>}

            <div className="campo-grupo">
              <label htmlFor="nombreTarea">Nombre de la tarea</label>
              <input
                id="nombreTarea"
                type="text"
                placeholder="Ej. Enviar informe mensual"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                maxLength={80}
              />
            </div>

            <div className="campo-grupo">
              <label htmlFor="descTarea">Descripción</label>
              <textarea
                id="descTarea"
                rows="4"
                placeholder="Detalla los pasos o notas importantes..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                maxLength={400}
              />
            </div>

            <div className="campo-grupo">
              <label>Tipo de tarea</label>
              <div className="selector-tipos">
                {TIPOS_TAREA.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`btn-tipo ${tipo === item.id ? 'activo' : ''}`}
                    onClick={() => setTipo(item.id)}
                  >
                    {item.etiqueta}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-primario btn-guardar">
              Guardar Tarea
            </button>
          </form>
        )}

        {/* 3. PANTALLA LISTA DE TAREAS */}
        {vista === 'lista' && (
          <section className="vista-lista">
            <div className="barra-filtros">
              <button
                type="button"
                className={`tab-filtro ${filtroEstado === 'pendientes' ? 'activo' : ''}`}
                onClick={() => setFiltroEstado('pendientes')}
              >
                Pendientes ({totalPendientes})
              </button>
              <button
                type="button"
                className={`tab-filtro ${filtroEstado === 'completadas' ? 'activo' : ''}`}
                onClick={() => setFiltroEstado('completadas')}
              >
                Completadas ({totalCompletadas})
              </button>
              <button
                type="button"
                className={`tab-filtro ${filtroEstado === 'todas' ? 'activo' : ''}`}
                onClick={() => setFiltroEstado('todas')}
              >
                Todas ({tareas.length})
              </button>
            </div>

            {tareasFiltradas.length === 0 ? (
              <div className="estado-vacio">
                <p>
                  {filtroEstado === 'pendientes' && 'No tienes tareas pendientes.'}
                  {filtroEstado === 'completadas' && 'Aún no hay tareas completadas.'}
                  {filtroEstado === 'todas' && 'No has agregado ninguna tarea todavía.'}
                </p>
                <button
                  type="button"
                  className="btn-primario"
                  onClick={() => setVista('agregar')}
                >
                  Crear primera tarea
                </button>
              </div>
            ) : (
              <div className="contenedor-items">
                {tareasFiltradas.map((tarea) => (
                  <article
                    key={tarea.id}
                    className={`item-tarea ${tarea.completada ? 'hecha' : ''}`}
                  >
                    <button
                      type="button"
                      className={`btn-check ${tarea.completada ? 'marcado' : ''}`}
                      onClick={() => alternarCompletada(tarea.id)}
                      aria-label="Marcar como completada"
                    >
                      {tarea.completada ? '✓' : ''}
                    </button>

                    <div
                      className="info-tarea-click"
                      onClick={() => abrirDetalle(tarea.id)}
                    >
                      <span className={`badge-tipo ${tarea.tipo}`}>
                        {obtenerEtiquetaTipo(tarea.tipo)}
                      </span>
                      <h3 className="titulo-item">{tarea.nombre}</h3>
                      <p className="subtitulo-item">Toca para ver detalles</p>
                    </div>

                    <button
                      type="button"
                      className="btn-eliminar"
                      onClick={() => eliminarTarea(tarea.id)}
                      aria-label="Eliminar tarea"
                    >
                      Eliminar
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 4. PANTALLA DETALLES DE TAREA */}
        {vista === 'detalle' && tareaActual && (
          <section className="vista-detalle">
            <div className="card-detalle">
              <div className="detalle-badges">
                <span className={`badge-tipo ${tareaActual.tipo}`}>
                  {obtenerEtiquetaTipo(tareaActual.tipo)}
                </span>
                <span
                  className={`badge-estado ${
                    tareaActual.completada ? 'completada' : 'pendiente'
                  }`}
                >
                  {tareaActual.completada ? 'Completada' : 'Pendiente'}
                </span>
              </div>

              <h2 className="detalle-titulo">{tareaActual.nombre}</h2>
              <p className="detalle-fecha">Registrada: {tareaActual.fechaCreacion}</p>

              <div className="detalle-caja-desc">
                <h4>Descripción</h4>
                <p>{tareaActual.descripcion}</p>
              </div>

              <div className="detalle-acciones">
                <button
                  type="button"
                  className="btn-primario"
                  onClick={() => alternarCompletada(tareaActual.id)}
                >
                  {tareaActual.completada
                    ? 'Marcar como Pendiente'
                    : 'Marcar como Completada'}
                </button>

                <button
                  type="button"
                  className="btn-peligro"
                  onClick={() => eliminarTarea(tareaActual.id)}
                >
                  Eliminar Tarea
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Barra de Navegación Inferior */}
      <nav className="bottom-nav">
        <button
          type="button"
          className={`nav-btn ${vista === 'inicio' ? 'activo' : ''}`}
          onClick={() => setVista('inicio')}
        >
          Inicio
        </button>
        <button
          type="button"
          className={`nav-btn ${vista === 'lista' || vista === 'detalle' ? 'activo' : ''}`}
          onClick={() => setVista('lista')}
        >
          Tareas
        </button>
        <button
          type="button"
          className={`nav-btn ${vista === 'agregar' ? 'activo' : ''}`}
          onClick={() => {
            setErrorFormulario('');
            setVista('agregar');
          }}
        >
          + Nueva
        </button>
      </nav>
    </div>
  );
}