// Invernadero automatizado STEAM - Arduino UNO
// Lee la humedad de la tierra y la temperatura, y decide cuándo regar.
// Librería necesaria: "DHT sensor library" de Adafruit (Herramientas > Administrar bibliotecas).

#include <DHT.h>

// --- Pines (los mismos del cableado) ---
#define PIN_HUMEDAD A0   // sensor de humedad de suelo (señal, cable amarillo)
#define PIN_DHT     2    // sensor de temperatura DHT11 (señal, cable verde)
#define PIN_RELE    7    // módulo relé que enciende la bomba (cable naranja)

// --- Calibración del sensor (mide los tuyos: en el aire = SECO, en un vaso con agua = MOJADO) ---
#define SECO   520
#define MOJADO 260

// --- Reglas del invernadero ---
const int UMBRAL = 40;               // si la humedad baja de 40 % -> regar
const int MARGEN = 10;               // dejar de regar al llegar a 40 + 10 = 50 %
const float TEMP_MAX = 32.0;         // arriba de 32 °C hay que ventilar
const unsigned long RIEGO_MAX_MS = 15000;  // seguridad: nunca regar más de 15 s seguidos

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

void setup() {
  Serial.begin(9600);
  pinMode(PIN_RELE, OUTPUT);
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

  // 2. DECIDIR y 3. ACTUAR (el cerebro)
  if (!bombaEncendida && humedad < UMBRAL) {
    encenderBomba();
  } else if (bombaEncendida && humedad >= UMBRAL + MARGEN) {
    apagarBomba();
  }

  // Seguridad: si el sensor falla o el tanque está vacío, no regar para siempre
  if (bombaEncendida && millis() - inicioRiego > RIEGO_MAX_MS) {
    apagarBomba();
    Serial.println("Riego detenido por tiempo. ¿Hay agua en el tanque?");
  }

  if (!isnan(temp) && temp > TEMP_MAX) {
    Serial.println("¡Hace mucho calor! Abre la ventana del invernadero.");
  }

  // 4. MOSTRAR (abre el Monitor Serie a 9600)
  Serial.print("Lectura A0: ");  Serial.print(lectura);
  Serial.print("  Humedad: ");   Serial.print(humedad);  Serial.print(" %");
  Serial.print("  Temp: ");      Serial.print(temp);     Serial.print(" C");
  Serial.print("  Bomba: ");     Serial.println(bombaEncendida ? "ENCENDIDA" : "apagada");

  delay(2000);  // revisar cada 2 segundos
}
