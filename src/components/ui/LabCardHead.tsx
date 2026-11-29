import type { ReactNode } from 'react';
import { heroCardHead, heroCardTitle, heroLabel } from '../../styles/ui';

interface LabCardHeadProps {
  kicker: string;
  title: string;
  /** Metadato no interactivo a la derecha (texto mono o glifo). */
  meta?: ReactNode;
  titleId?: string;
}

/** Cabecera de tarjeta de laboratorio: etiqueta en acento + titular Anton + metadato. */
export function LabCardHead({ kicker, title, meta, titleId }: LabCardHeadProps) {
  return (
    <div className={heroCardHead}>
      <div className="min-w-0">
        <span className={heroLabel}>{kicker}</span>
        <h2 className={heroCardTitle} id={titleId}>
          {title}
        </h2>
      </div>
      {meta !== undefined && <div className="flex-none pt-[2px]">{meta}</div>}
    </div>
  );
}
