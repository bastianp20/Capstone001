import { Modal } from 'react-native';

import { useTutorialAlAbrir } from '@/hooks/useTutorialAlAbrir';

import { FlujoTutorial } from './FlujoTutorial';

/** El tutorial: se abre solo al abrir la app (antes del login) o a mano desde el login o Perfil. */
export function TutorialAlAbrir() {
  const t = useTutorialAlAbrir();
  return (
    <Modal visible={t.visible} animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={() => t.cerrar(false)}>
      {t.visible && <FlujoTutorial inicial={null} conCasilla={t.conCasilla} onCerrar={t.cerrar} />}
    </Modal>
  );
}
