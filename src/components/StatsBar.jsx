export function StatsBar({ crm, filterPropietario }) {
  const normalizarNombre = (str = '') =>
    str
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .split(/\s+/)
      .sort()
      .join(' ');

  const META_ASESOR = {
    gestion: 25,
    visitas: 100,
    llamadas: 125,
  };

  const METAS_INDIVIDUALES = {
    [normalizarNombre('JOSE FERNANDO FORERO CARDONA')]: {
      gestion: 50,
      visitas: 70,
      llamadas: 100,
    },
    [normalizarNombre('MONICA ANDREA LOPERA AGUDELO')]: {
      gestion: 100,
      visitas: 25,
      llamadas: 125,
    },
    [normalizarNombre('LUIS GUILLERMO HERNANDEZ BARRAZA')]: {
      gestion: 75,
      visitas: 20,
      llamadas: 100,
    },
    [normalizarNombre('JULIO CESAR DIAZ COLORADO')]: {
      gestion: 100,
      visitas: 60,
      llamadas: 90,
    },
    [normalizarNombre('MICHAEL JHESIT OSORIO RIOS')]: {
      gestion: 100,
      visitas: 60,
      llamadas: 90,
    },
  };

  const obtenerMeta = (nombre) =>
    METAS_INDIVIDUALES[normalizarNombre(nombre)] ?? META_ASESOR;

  const propietarioSeleccionado =
    filterPropietario ?? crm.filterPropietario;

  // Usar las mismas zonas que utiliza el hook.
  let personas = propietarioSeleccionado
    ? [propietarioSeleccionado]
    : crm.filterZona
      ? crm.zonas[crm.filterZona] || []
      : crm.options.asesores || [];

  if (crm.filterZona) {
    const nombresZona = new Set(
      (crm.zonas[crm.filterZona] || []).map(normalizarNombre)
    );

    personas = personas.filter(nombre =>
      nombresZona.has(normalizarNombre(nombre))
    );
  }

  const asesores = [
    ...new Map(
      personas.map(nombre => [normalizarNombre(nombre), nombre])
    ).values(),
  ];

  const metas = asesores.reduce(
    (total, nombre) => {
      const meta = obtenerMeta(nombre);

      return {
        gestion: total.gestion + meta.gestion,
        visitas: total.visitas + meta.visitas,
        llamadas: total.llamadas + meta.llamadas,
      };
    },
    { gestion: 0, visitas: 0, llamadas: 0 }
  );

  const calcDias = () => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (crm.dateFrom && crm.dateTo) {
      const from = new Date(crm.dateFrom);
      const to = new Date(crm.dateTo);
      return Math.max(1, Math.round((to - from) / 86400000) + 1);
    }

    if (crm.dateFrom) {
      const from = new Date(crm.dateFrom);
      return Math.max(1, Math.round((hoy - from) / 86400000) + 1);
    }

    return hoy.getDate();
  };

  const dias = calcDias();
  const stats = crm.stats;

  const calcPct = (actual, meta) =>
    meta === 0 ? 0 : Math.min((actual / meta) * 100, 100);

  const pGestion = calcPct(stats.gestion, metas.gestion);
  const pVisitas = calcPct(stats.visitas, metas.visitas);
  const pLlamadas = calcPct(stats.llamadas, metas.llamadas);

  const pTotal = (pGestion + pVisitas + pLlamadas) / 3;

  const getColor = (pct) => {
    if (pct >= 100) return 'rgb(19,199,28)';
    if (pct >= 60) return 'rgb(255,180,0)';
    return 'rgb(220,50,50)';
  };

  const labelAsesor =
    propietarioSeleccionado || `${asesores.length} asesores`;

  const ProgressGroup = ({ pct, actual, meta }) => (
    <div className="progress-group">
      <p>
        {pct.toFixed(1)}% · {actual.toLocaleString('es-CO')} /{' '}
        {meta.toLocaleString('es-CO')}
      </p>
      <div className="progress-barGesti">
        <div
          className="progress-fillGesti"
          style={{
            width: `${pct}%`,
            backgroundColor: getColor(pct),
          }}
        />
      </div>
    </div>
  );

  const indicadores = [
    {
      key: 'gestion',
      label: 'Gestión',
      pct: pGestion,
      clase: 'fiel-progres1',
      color: 'green',
    },
    {
      key: 'visitas',
      label: 'Visitas',
      pct: pVisitas,
      clase: 'fiel-progres2',
      color: 'amber',
    },
    {
      key: 'llamadas',
      label: 'Llamadas',
      pct: pLlamadas,
      clase: 'fiel-progres3',
      color: '',
    },
  ];

  return (
    <div className="stats-bar">
      <div className="stat-card">
        <span className="stat-label">
          Total · {crm.dateFrom && crm.dateTo
            ? `${crm.dateFrom} → ${crm.dateTo}`
            : crm.dateFrom
              ? `desde ${crm.dateFrom}`
              : crm.dateTo
                ? `hasta ${crm.dateTo}`
                : 'período'}
        </span>
        <span className="stat-value accent">
          {crm.loading ? '…' : stats.totalMes.toLocaleString('es-CO')}
        </span>
      </div>

      {indicadores.map(({ key, label, pct, clase, color }) => (
        <div className={clase} key={key}>
          {crm.loading ? '…' : (
            <ProgressGroup
              pct={pct}
              actual={stats[key]}
              meta={metas[key]}
            />
          )}
          <div className="stat-card">
            <span className="stat-label">
              {label} · {dias}d · {labelAsesor}
            </span>
            <span className={`stat-value ${color}`}>
              {crm.loading ? '…' : stats[key].toLocaleString('es-CO')}
            </span>
          </div>
        </div>
      ))}

      <div className="fiel-progres4">
        <div className="stat-card">
          <span className="stat-label">
            Cumplimiento total · {labelAsesor}
          </span>
          <span className="stat-value">
            {crm.loading ? '…' : `${pTotal.toFixed(1)}%`}
          </span>
        </div>
      </div>

      <div className="stat-card">
        <span className="stat-label">Filtrados</span>
        <span className="stat-value">
          {crm.loading ? '…' : crm.filtered.length.toLocaleString('es-CO')}
        </span>
      </div>
    </div>
  );
}