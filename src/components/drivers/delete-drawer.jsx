import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ConfirmDrawer } from '@/ui/confirm-drawer';
import { deleteMutation } from '@/queries/drivers';

const KINDS = {
    evaluation: {
        title: 'Eliminar evaluación',
        description: () => 'Se borrarán las estrellas y la nota de esta evaluación.',
        confirmLabel: 'Eliminar',
        success: 'Evaluación eliminada',
        path: target => `/evaluations/${target.id}`,
    },
    sighting: {
        title: 'Eliminar avistamiento',
        description: () => 'Se borrará este registro de la lista de veces que te ha salido.',
        confirmLabel: 'Eliminar',
        success: 'Avistamiento eliminado',
        path: target => `/sightings/${target.id}`,
    },
    avatar: {
        title: 'Quitar avatar',
        description: () => 'Se borrará la foto. Se vuelve a generar en el siguiente escaneo donde se vea su cara.',
        confirmLabel: 'Quitar avatar',
        success: 'Avatar eliminado',
        path: (target, driver) => `/drivers/${driver.id}/avatar`,
    },
    driver: {
        title: 'Eliminar conductor',
        description: driver =>
            `Se borrará a ${driver.name} con todos sus avistamientos, evaluaciones y su avatar. No se puede deshacer.`,
        confirmLabel: 'Eliminar conductor',
        success: 'Conductor eliminado',
        path: (target, driver) => `/drivers/${driver.id}`,
    },
};

export const DeleteDrawer = ({ target, driver, onClose, onDriverDeleted }) => {
    const queryClient = useQueryClient();
    const $lastTarget = useRef(target);
    if (target) $lastTarget.current = target;
    const current = target ?? $lastTarget.current;
    const kind = current && KINDS[current.kind];

    const { mutate, isPending } = useMutation(
        deleteMutation({
            onSuccess: () => {
                if (current.kind === 'driver') {
                    queryClient.removeQueries({ queryKey: ['drivers', driver.id] });
                    queryClient.invalidateQueries({ queryKey: ['drivers'], exact: true });
                    onDriverDeleted();
                } else {
                    queryClient.invalidateQueries({ queryKey: ['drivers'] });
                }
                toast.success(kind.success);
                onClose();
            },
            onError: error => toast.error(error.message),
        }),
    );

    if (!kind || !driver) return null;

    return (
        <ConfirmDrawer
            open={!!target}
            onOpenChange={open => !open && onClose()}
            title={kind.title}
            description={kind.description(driver)}
            confirmLabel={kind.confirmLabel}
            isPending={isPending}
            onConfirm={() => mutate(kind.path(current, driver))}
        />
    );
};
