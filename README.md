# CarScan

App pessoal para fotografar carros na rua e estacioná-los no teu stand.
Instala-se no Android a partir do Chrome e não precisa de servidor.

## O que faz

- Fotografa o carro com uma moldura e tapa caras e matrículas **no telemóvel**, antes de guardar ou enviar.
- Identifica o modelo com o Gemini. Lê a foto duas vezes e avisa quando há dúvida.
- Guarda uma ficha com ano, preço estimado, cor, raridade e potência.
- Recorta o carro da fotografia, no telemóvel, e mostra-o num cenário da cor da pintura.
- Mostra o progresso num parque com um piso por marca.
- Funciona sem internet: as fotos ficam em fila para identificar mais tarde.

## Regras do jogo

- Cada modelo é uma só carta. Gerações e versões não contam à parte; as versões dão um selo.
- A raridade mede a dificuldade de encontrar o carro em Portugal, não o preço.
- Com 30 anos ou mais, o carro é clássico e pelo menos Raro.
- A carta fica com a raridade mais alta que já apanhaste.
- A segunda opinião é sugerida se as duas leituras derem modelos diferentes, se a confiança for inferior a 75% ou se o modelo não estiver no catálogo.

## Dados e chave

Fotos, garagem e chave do Gemini ficam só no telemóvel. **Nunca ponhas a chave neste repositório.**
A cópia de segurança (Definições) inclui as fotos, mas não a chave.

## Desenvolvimento

Não há compilação. Para experimentar: `python3 -m http.server` nesta pasta. Testes das regras: `npm test`.

- `js/catalog.js`: marcas, modelos e raridade. É aqui que se acrescentam carros.
- `js/match.js`: regras do jogo.
- `sw.js`: muda `VERSION` a cada publicação, para o telemóvel receber a atualização.

## Componentes de terceiros

- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) (MIT), em `vendor/ort`
- Detetor de matrículas de [open-image-models](https://github.com/ankandrew/open-image-models) (MIT), em `models/plates.onnx`
- Detetor de caras [YuNet](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet) (MIT), em `models/faces.onnx`
- Recorte do carro: modelo silueta, uma redução do [U²-Net](https://github.com/xuebinqin/U-2-Net) (Apache 2.0) distribuída pelo [rembg](https://github.com/danielgatis/rembg), em `models/cutout.onnx.gz`
- Tipo de letra [Archivo](https://github.com/Omnibus-Type/Archivo) (OFL), em `fonts`
