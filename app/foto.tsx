/** Foto do exercício tirada do próprio 4D. É enfeite: o nome sempre aparece ao lado. */
export function Foto({ id, tam = 64 }: { id: string; tam?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="foto" src={`/fotos/${id}.webp`} alt="" width={tam} height={tam} loading="lazy" style={{ width: tam, height: tam }} />;
}
