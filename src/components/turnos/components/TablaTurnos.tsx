import type { ReactNode } from 'react';
import { Badge, Spinner, Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import type { ITurno } from '../../../types/Turno.type';
import styles from '../listadoTurnos.module.scss';

interface TablaTurnosProps {
  turnos: ITurno[];
  isLoading: boolean;
  mensajeVacio: string;
  etiquetaCarga: string;
  mostrarSoloHora?: boolean;
  className?: string;
  loadingClassName?: string;
  renderAcciones?: (turno: ITurno) => ReactNode;
}

const TablaTurnos = ({
  turnos,
  isLoading,
  mensajeVacio,
  etiquetaCarga,
  mostrarSoloHora = false,
  className,
  loadingClassName = 'py-5',
  renderAcciones,
}: TablaTurnosProps) => {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className={`${loadingClassName} text-center`} role="status" aria-label={etiquetaCarga}>
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <Table responsive hover className={`${styles.tabla} ${className ?? ''}`}>
      <thead>
        <tr>
          <th>Paciente</th>
          <th>Especialidad</th>
          <th>Médico</th>
          <th>{mostrarSoloHora ? 'Hora' : 'Fecha y hora'}</th>
          <th>Estado</th>
          {renderAcciones && <th>Acciones</th>}
        </tr>
      </thead>
      <tbody>
        {turnos.length === 0 ? (
          <tr>
            <td colSpan={renderAcciones ? 6 : 5} className="py-4 text-center text-muted">
              {mensajeVacio}
            </td>
          </tr>
        ) : (
          turnos.map((turno) => {
            const fecha = new Date(turno.fechaTurno);
            const pendiente = turno.estado === 'pendiente';
            const enAtencion = turno.estado === 'en atencion';
            const nombrePaciente = turno.pacienteId?.nombre ?? 'Paciente sin asignar';

            return (
              <tr
                key={turno.id}
                className={styles.filaClickeable}
                role="link"
                tabIndex={0}
                aria-label={`Ver detalle del turno de ${nombrePaciente}`}
                onClick={() => navigate(`/turno-detalle/${turno.id}`)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') navigate(`/turno-detalle/${turno.id}`);
                }}
              >
                <td>{nombrePaciente}</td>
                <td>{turno.especialidadId?.nombre ?? 'Sin especialidad'}</td>
                <td>{turno.medicoId?.nombre ?? 'Sin médico asignado'}</td>
                <td>
                  {!mostrarSoloHora && (
                    <>
                      {fecha.toLocaleDateString('es-AR')} ·{' '}
                    </>
                  )}
                  {fecha.toLocaleTimeString('es-AR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  })}
                </td>
                <td>
                  <Badge
                    bg={
                      turno.estado === 'atendido'
                        ? 'success'
                        : turno.estado === 'cancelado'
                          ? 'secondary'
                          : enAtencion
                            ? 'info'
                            : 'warning'
                    }
                    text={pendiente || enAtencion ? 'dark' : undefined}
                  >
                    {pendiente
                      ? 'Pendiente'
                      : turno.estado === 'atendido'
                        ? 'Atendido'
                        : turno.estado === 'cancelado'
                          ? 'Cancelado'
                          : 'En atención'}
                  </Badge>
                </td>
                {renderAcciones && (
                  <td>
                    <div
                      className={styles.acciones}
                      onClick={(event) => event.stopPropagation()}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      {renderAcciones(turno)}
                    </div>
                  </td>
                )}
              </tr>
            );
          })
        )}
      </tbody>
    </Table>
  );
};

export default TablaTurnos;
