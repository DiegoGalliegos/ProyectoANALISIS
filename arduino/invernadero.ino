// Invernadero automatizado STEAM - Arduino UNO
// Lee la humedad de la tierra y la temperatura, y decide cuándo regar.
// Librería necesaria: "DHT sensor library" de Adafruit (Herramientas > Administrar bibliotecas).

#include <DHT.h>

// --- Pines (los mismos del cableado) ---
#define PIN_HUMEDAD A0   // sensor de humedad de suelo (señal, cable amarillo)
#define PIN_DHT     2    // sensor de temperatura DHT11 (señal, cable verde)
#define PIN_RELE    7    // módulo relé que enciende la bomba (cable naranja)
#define PIN_REARME  4    // botón de rearme (a GND); usa la resistencia interna (INPUT_PULLUP)
#define PIN_ALARMA  13   // LED de la placa: parpadea si el riego quedó bloqueado

// --- Calibración del sensor (mide los tuyos: en el aire = SECO, en un vaso con agua = MOJADO) ---
#define SECO   520
#define MOJADO 260

// --- Reglas del invernadero ---
const int UMBRAL = 40;               // si la humedad baja de 40 % -> regar
const int MARGEN = 10;               // dejar de regar al llegar a 40 + 10 = 50 %
const float TEMP_MAX = 32.0;         // arriba de 32 °C hay que ventilar
const unsigned long RIEGO_MAX_MS = 15000;  // seguridad: nunca regar más de 15 s seguidos
// Protección ante una falla que no se quita sola (sensor roto, tanque vacío, manguera suelta):
//   1.ª y 2.ª vez que se pasa del tiempo máximo -> apagar y ESPERAR 30 min antes de volver a intentar;
//   3.ª vez seguida -> BLOQUEAR el riego hasta que alguien revise y presione el botón de rearme.
// Un riego que termina bien (la tierra llega a UMBRAL + MARGEN) reinicia la cuenta de fallas.
// Es la misma política que usan la maqueta y el juego (INV.riego en js/banco.js).
const unsigned long ESPERA_MS = 30UL * 60UL * 1000UL;
const int MAX_FALLAS = 3;
int fallas = 0;
bool bloqueado = false;
unsigned long finEspera = 0;
bool enEspera = false;

// Muchos módulos relé se activan con LOW. Si tu bomba hace lo contrario, cambia LOW por HIGH.
#define RELE_ENCENDIDO LOW
#define RELE_APAGADO   HIGH

DHT dht(PIN_DHT, DHT11);
bool bombaEncendida = false;
unsigned long inicioRiego = 0;

void encenderBomba() {
  digitalWrite(PIN_RELE, RELE_ENCENDIDO);
  bombaEncendida = true;
  inicioRiego = millis();
}

void apagarBomba() {
  digitalWrite(PIN_RELE, RELE_APAGADO);
  bombaEncendida = false;
}

void fallaRiego() {
  apagarBomba();
  fallas++;
  if (fallas >= MAX_FALLAS) {
    bloqueado = true;
    Serial.println("RIEGO BLOQUEADO: revisa sensor, tanque y manguera; luego presiona REARME.");
  } else {
    enEspera = true;
    finEspera = millis() + ESPERA_MS;
    Serial.print("Riego detenido por tiempo (falla "); Serial.print(fallas); Serial.println("). Espero 30 min.");
  }
}

bool riegoPermitido() {
  if (bloqueado) return false;
  if (enEspera && (long)(millis() - finEspera) < 0) return false;   // resta segura aunque millis() se reinicie
  enEspera = false;
  return true;
}

void setup() {
  Serial.begin(9600);
  pinMode(PIN_RELE, OUTPUT);
  pinMode(PIN_REARME, INPUT_PULLUP);
  pinMode(PIN_ALARMA, OUTPUT);
  apagarBomba();
  dht.begin();
  Serial.println("Invernadero listo");
}

void loop() {
  // 1. LEER (los sentidos)
  int lectura = analogRead(PIN_HUMEDAD);
  int humedad = map(lectura, SECO, MOJADO, 0, 100);   // regla de tres: lectura -> %
  humedad = constrain(humedad, 0, 100);
  float temp = dht.readTemperature();

  // Botón de rearme: solo después de revisar la causa
  if (digitalRead(PIN_REARME) == LOW) { bloqueado = false; enEspera = false; fallas = 0; }

  // 2. DECIDIR y 3. ACTUAR (el cerebro)
  if (!bombaEncendida && humedad < UMBRAL && riegoPermitido()) {
    encenderBomba();
  } else if (bombaEncendida && humedad >= UMBRAL + MARGEN) {
    apagarBomba();
    fallas = 0;                       // riego terminado bien
  }

  // Seguridad: si el sensor falla o el tanque está vacío, no regar para siempre (y no volver a intentar de inmediato)
  if (bombaEncendida && millis() - inicioRiego > RIEGO_MAX_MS) {
    fallaRiego();
  }
  digitalWrite(PIN_ALARMA, bloqueado && (millis() / 500) % 2);   // LED de alarma parpadeando

  if (!isnan(temp) && temp > TEMP_MAX) {
    Serial.println("¡Hace mucho calor! Abre la ventana del invernadero.");
  }

  // 4. MOSTRAR (abre el Monitor Serie a 9600)
  Serial.print("Lectura A0: ");  Serial.print(lectura);
  Serial.print("  Humedad: ");   Serial.print(humedad);  Serial.print(" %");
  Serial.print("  Temp: ");      Serial.print(temp);     Serial.print(" C");
  Serial.print("  Bomba: ");     Serial.print(bombaEncendida ? "ENCENDIDA" : "apagada");
  Serial.print("  Fallas: ");    Serial.print(fallas);
  Serial.println(bloqueado ? "  BLOQUEADO" : (enEspera ? "  en espera" : ""));

  delay(2000);  // revisar cada 2 segundos
}
