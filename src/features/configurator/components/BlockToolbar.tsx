import type { Catalog, TierId } from '../types';
import { TierPicker } from './Steps';

interface Props {
  catalog: Catalog;
  label: string;
  tier: TierId;
  onTier: (tier: TierId) => void;
  onRemove: () => void;
  onClose: () => void;
}

/** Editor for the module selected in the 3D view or the list. */
export function BlockToolbar({ catalog, label, tier, onTier, onRemove, onClose }: Props) {
  return (
    <div
      role="region"
      aria-label={`Redigera ${label}`}
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-surface-inverse p-3 pl-4 text-inverse"
    >
      <p className="min-w-0 flex-1 basis-32 text-body font-semibold">{label}</p>
      <TierPicker catalog={catalog} value={tier} label={label} onChange={onTier} inverse />
      <div className="flex gap-1">
        <button
          type="button"
          onClick={onRemove}
          className="press min-h-11 rounded-control px-3.5 text-meta font-semibold text-inverse-muted hover:bg-surface-inverse-raised hover:text-inverse"
        >
          Ta bort
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Stäng redigeringen"
          className="press flex size-11 items-center justify-center rounded-control text-[1.25rem] text-inverse-muted hover:bg-surface-inverse-raised hover:text-inverse"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>
  );
}
