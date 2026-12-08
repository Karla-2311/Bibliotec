package com.Bibliotec.Bibliotec.service;

import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Service
public class NotificacionService {

    private static final Logger log = LoggerFactory.getLogger(NotificacionService.class);

    private final RestClient cliente;
    private final String smsFrom;
    private final String whatsappFrom;
    private final String prefijoSms;
    private final String prefijoWhatsapp;
    private final boolean listo;

    public NotificacionService(@Value("${notificaciones.enabled:false}") boolean habilitado,
                               @Value("${infobip.base-url:}") String baseUrl,
                               @Value("${infobip.api-key:}") String apiKey,
                               @Value("${infobip.sms-from:}") String smsFrom,
                               @Value("${infobip.whatsapp-from:}") String whatsappFrom,
                               @Value("${infobip.sms-prefijo:52}") String prefijoSms,
                               @Value("${infobip.whatsapp-prefijo:52}") String prefijoWhatsapp) {
        this.smsFrom = smsFrom;
        this.whatsappFrom = whatsappFrom;
        this.prefijoSms = prefijoSms;
        this.prefijoWhatsapp = prefijoWhatsapp;

        if (habilitado && !baseUrl.isBlank() && !apiKey.isBlank()) {
            this.cliente = RestClient.builder()
                    .baseUrl(baseUrl)
                    .defaultHeader("Authorization", "App " + apiKey)
                    .defaultHeader("Accept", MediaType.APPLICATION_JSON_VALUE)
                    .build();
            this.listo = true;
            log.info("Notificaciones habilitadas (SMS y WhatsApp)");
        } else {
            this.cliente = null;
            this.listo = false;
            log.warn("Notificaciones deshabilitadas o sin credenciales: no se enviarán SMS ni WhatsApp");
        }
    }

    // Mensaje de bienvenida al crear una cuenta: WhatsApp y SMS
    public void bienvenida(String nombreCompleto, String telefono) {
        if (!listo || telefono == null || telefono.isBlank()) {
            return;
        }
        String primerNombre = nombreCompleto.trim().split("\\s+")[0];
        String texto = "¡Bienvenido a BiblioTec, " + primerNombre + "! Tu cuenta fue creada con éxito. "
                + "Ya puedes consultar el catálogo y solicitar tus libros.";
        String digitos = telefono.replaceAll("\\D", "");

        // Se envía en segundo plano para no retrasar el registro
        CompletableFuture.runAsync(() -> {
            enviarWhatsapp(digitos, texto);
            enviarSms(digitos, texto);
        });
    }

    private void enviarSms(String digitos, String texto) {
        Map<String, Object> cuerpo = Map.of("messages", List.of(Map.of(
                "from", smsFrom,
                "destinations", List.of(Map.of("to", prefijoSms + digitos)),
                "text", texto)));
        enviar("SMS", "/sms/2/text/advanced", cuerpo, digitos);
    }

    private void enviarWhatsapp(String digitos, String texto) {
        Map<String, Object> cuerpo = Map.of(
                "from", whatsappFrom,
                "to", prefijoWhatsapp + digitos,
                "content", Map.of("text", texto));
        enviar("WhatsApp", "/whatsapp/1/message/text", cuerpo, digitos);
    }

    private void enviar(String canal, String ruta, Map<String, Object> cuerpo, String digitos) {
        try {
            String respuesta = cliente.post()
                    .uri(ruta)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(cuerpo)
                    .retrieve()
                    .body(String.class);
            log.info("{} enviado a ***{}: {}", canal, ultimos4(digitos), recortar(respuesta));
        } catch (RestClientResponseException e) {
            log.warn("{} rechazado para ***{} (HTTP {}): {}", canal, ultimos4(digitos),
                    e.getStatusCode().value(), recortar(e.getResponseBodyAsString()));
        } catch (RuntimeException e) {
            log.warn("No se pudo enviar el {} a ***{}: {}", canal, ultimos4(digitos), e.getMessage());
        }
    }

    // En los logs nunca se imprime el teléfono completo
    private String ultimos4(String digitos) {
        return digitos.length() <= 4 ? digitos : digitos.substring(digitos.length() - 4);
    }

    private String recortar(String texto) {
        if (texto == null) {
            return "";
        }
        return texto.length() > 300 ? texto.substring(0, 300) + "..." : texto;
    }
}
