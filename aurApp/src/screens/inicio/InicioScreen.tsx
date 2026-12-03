import { router } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AvisosCitas } from '@/components/avisos/AvisosCitas';
import { BotonPedirHora } from '@/components/inicio/BotonPedirHora';
import { EncabezadoInicio } from '@/components/inicio/EncabezadoInicio';
import { EncabezadoSinMascotas } from '@/components/inicio/EncabezadoSinMascotas';
import { HuellasFondo } from '@/components/inicio/HuellasFondo';
import { TarjetaFicha } from '@/components/inicio/TarjetaFicha';
import { TarjetaRecordatorio } from '@/components/inicio/TarjetaRecordatorio';
import { TarjetaSintomas } from '@/components/inicio/TarjetaSintomas';
import { EstadoCarga } from '@/components/ui/EstadoCarga';
import { TarjetaAccion } from '@/components/ui/TarjetaAccion';
import { HojaFotoMascota } from '@/components/mascota/HojaFotoMascota';
import { TarjetaEntradaUrgencias } from '@/components/urgencias/TarjetaEntradaUrgencias';
import { EstadoVacio } from '@/components/ui/EstadoVacio';
import { ALTURA_BARRA_NAVEGACION, TEXTOS_CALIFICACION, TEXTOS_CARGA, TEXTOS_INICIO } from '@/constants/constants';
import { useInicioScreenStyles } from '@/css/InicioPage';
import { useBarraEstadoClara } from '@/hooks/useBarraEstadoClara';
import { useFotoMascota } from '@/hooks/useFotoMascota';
import { useInicio } from '@/hooks/useInicio';
import { useColores } from '@/context/TemaContext';

const irAPerfil = () => router.navigate('/perfil');
const irACitas = () => router.navigate('/citas');
const agregarMascota = () => router.push('/mascota/nueva');
const calificarAtencion = () => router.push('/calificar');

export default function InicioScreen() {
  const COLORES = useColores();
  const styles = useInicioScreenStyles();
  const insets = useSafeAreaInsets();
  useBarraEstadoClara();
  const { nombreUsuario, nombreCompleto, mascotas, mascota, resumen, seleccionarMascota, cargando, error, recargar, recargando } =
    useInicio();
  const fotoMascota = useFotoMascota(mascota ?? null);

  const pedirHora = () => router.push({ pathname: '/pedir-hora', params: mascota ? { mascotaId: mascota.id } : {} });

  const contenido = () => {
    if (cargando) return <EstadoCarga />;
    if (error) return <EstadoVacio icono="cancelar" titulo={error} textoAccion={TEXTOS_CARGA.reintentar} onAccion={recargar} />;
    if (!mascota || !resumen) {
      return (
        <EstadoVacio
          icono="huella"
          titulo={TEXTOS_INICIO.sinMascotasTitulo}
          detalle={TEXTOS_INICIO.sinMascotasDetalle}
          textoAccion={TEXTOS_INICIO.agregarMascota}
          onAccion={agregarMascota}
        />
      );
    }
    const [vacunas, control] = resumen.recordatorios;
    return (
      <>
        <View style={styles.filaBento}>
          <TarjetaFicha
            nombreMascota={mascota.nombre}
            porcentaje={resumen.fichaPorcentaje}
            resumen={resumen.fichaResumen}
            onPress={() => router.push({ pathname: '/mascota/[id]', params: { id: mascota.id } })}
          />
          <View style={styles.columnaBento}>
            <TarjetaRecordatorio recordatorio={vacunas} onPress={() => router.navigate('/historial')} />
            <TarjetaRecordatorio recordatorio={control} onPress={() => router.navigate('/historial')} />
          </View>
        </View>

        <TarjetaSintomas nombreMascota={mascota.nombre} onPress={pedirHora} />

        <View style={styles.contenedorBoton}>
          <BotonPedirHora onPress={pedirHora} />
        </View>
      </>
    );
  };

  return (
    <View style={styles.pantalla}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: ALTURA_BARRA_NAVEGACION + insets.bottom + 36 }}
        refreshControl={<RefreshControl refreshing={recargando} onRefresh={recargar} tintColor={COLORES.blanco} colors={[COLORES.primario]} />}>
        {mascota && resumen ? (
          <EncabezadoInicio
            nombreUsuario={nombreUsuario}
            nombreCompleto={nombreCompleto}
            mascotas={mascotas}
            mascota={mascota}
            resumen={resumen}
            onSeleccionarMascota={seleccionarMascota}
            onAgregarMascota={agregarMascota}
            onIrAPerfil={irAPerfil}
            onVerCita={irACitas}
            onCambiarFotoMascota={fotoMascota.abrir}
          />
        ) : (
          <EncabezadoSinMascotas nombreUsuario={nombreUsuario} nombreCompleto={nombreCompleto} onIrAPerfil={irAPerfil} />
        )}

        <View style={styles.cuerpo}>
          <HuellasFondo />
          <AvisosCitas />
          {contenido()}
          <TarjetaAccion
            icono="estrella"
            tono="crema"
            titulo={TEXTOS_CALIFICACION.tarjetaTitulo}
            detalle={TEXTOS_CALIFICACION.tarjetaDetalle}
            onPress={calificarAtencion}
          />
          <TarjetaEntradaUrgencias />
        </View>
      </ScrollView>
      {mascota && (
        <HojaFotoMascota
          visible={fotoMascota.abierta}
          nombre={mascota.nombre}
          fotoUrl={mascota.fotoUrl}
          ocupado={fotoMascota.ocupado}
          error={fotoMascota.error}
          onTomar={fotoMascota.tomar}
          onElegir={fotoMascota.elegir}
          onQuitar={fotoMascota.quitar}
          onCerrar={fotoMascota.cerrar}
        />
      )}
    </View>
  );
}
