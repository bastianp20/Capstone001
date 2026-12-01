import { FilaOpcion } from '@/components/ui/FilaOpcion';
import { FilaOpcionInterruptor } from '@/components/ui/FilaOpcionInterruptor';
import { TEXTOS_TUTORIAL as T } from '@/constants/constants';
import { usePreferenciaTutorial } from '@/hooks/usePreferenciaTutorial';
import { abrirTutorialAhora } from '@/lib/preferenciaTutorial';

/** En Perfil: volver a activar el tutorial al abrir la app y verlo ahora (eligiendo cuál). */
export function FilasTutorial() {
  const { oculto, cambiarOculto } = usePreferenciaTutorial('inicio');
  return (
    <>
      <FilaOpcionInterruptor icono="chispas" tono="lavanda" texto={T.mostrarAlAbrir} valor={!oculto} onCambiar={(v) => cambiarOculto(!v)} />
      <FilaOpcion icono="ayuda" tono="menta" texto={T.verAhora} onPress={abrirTutorialAhora} />
    </>
  );
}
