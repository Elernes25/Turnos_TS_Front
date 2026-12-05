import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { clientesAxios } from '../../config/axios';
import { useFetch } from '../../hooks/useFetch';
import type { ITurno } from '../../types/Turno.type';
import styles from './listadoTurnos.module.scss';
import TablaTurnos from './components/TablaTurnos';

const TurnosPasados = () => {
  const { data: turnos, setData: setTurnos, isLoading, refetch } = useFetch<ITurno[]>('/turnos');
  const [cancelandoPendientes, setCancelandoPendientes] = useState(false);
  const turnosProcesados = useRef(new Set<string>());

  const inicioHoy = new Date();
  inicioHoy.setHours(0, 0, 0, 0);

  const turnosPasados = [...(turnos ?? [])]
    .filter((turno) => {
      const fechaTurno = new Date(turno.fechaTurno);
      return !Number.isNaN(fechaTurno.getTime()) && fechaTurno < inicioHoy;
    })
    .sort((a, b) => new Date(b.fechaTurno).getTime() - new Date(a.fechaTurno).getTime());

  useEffect(() => {
    const pendientesPasados = turnosPasados.filter(
      (turno) => turno.estado === 'pendiente' && !turnosProcesados.current.has(turno.id)
    );

    if (pendientesPasados.length === 0) return;

    pendientesPasados.forEach((turno) => turnosProcesados.current.add(turno.id));
    setCancelandoPendientes(true);

    void Promise.all(pendientesPasados.map(async (turno) => {
      try {
        await clientesAxios.patch(`/turnos/cancelar/${turno.id}`, { estado: 'cancelado' });
        setTurnos((actuales) => (actuales ?? []).map((actual) =>
          actual.id === turno.id ? { ...actual, estado: 'cancelado' } : actual
        ));
      } catch (error) {
        console.error(error);
        toast.error(`No se pudo cancelar el turno de ${turno.pacienteId?.nombre ?? 'la persona'}.`);
      }
    }))
      .then(() => refetch())
      .finally(() => setCancelandoPendientes(false));
  }, [refetch, setTurnos, turnosPasados]);

  return (
    <div className={styles.contenedor}>
      <div className={styles.encabezado}>
        <h1>Turnos pasados</h1>
        <p>Consultá los turnos anteriores a hoy.</p>
      </div>

      <TablaTurnos
        turnos={turnosPasados}
        isLoading={isLoading || cancelandoPendientes}
        mensajeVacio="No hay turnos pasados."
        etiquetaCarga="Cargando turnos pasados"
      />
    </div>
  );
};

export default TurnosPasados;
