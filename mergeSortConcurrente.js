const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

/**
 * Fusiona dos arreglos ordenados en uno solo también ordenado.
 * Esta función es parte esencial del algoritmo Merge Sort.
 *
 * @param {number[]} izquierda - Subarreglo izquierdo ya ordenado.
 * @param {number[]} derecha - Subarreglo derecho ya ordenado.
 * @returns {number[]} - Nuevo arreglo fusionado y ordenado.
 */
function merge(izquierda, derecha) {
    const resultado = [];
    let i = 0;
    let j = 0;

    while (i < izquierda.length && j < derecha.length) {
        if (izquierda[i] <= derecha[j]) {
            resultado.push(izquierda[i]);
            i++;
        } else {
            resultado.push(derecha[j]);
            j++;
        }
    }

    // Agregar elementos restantes
    return resultado.concat(izquierda.slice(i)).concat(derecha.slice(j));
}

/**
 * Implementación recursiva clásica de Merge Sort.
 * Este método se usa cuando el arreglo es pequeño o cuando ya estamos dentro de un worker.
 *
 * @param {number[]} arreglo - Arreglo a ordenar.
 * @returns {number[]} - Arreglo ordenado.
 */
function mergeSortRecursivo(arreglo) {
    // Caso base: un arreglo de tamaño 0 o 1 ya está ordenado
    if (arreglo.length <= 1) {
        return arreglo;
    }

    const medio = Math.floor(arreglo.length / 2);
    const izquierda = arreglo.slice(0, medio);
    const derecha = arreglo.slice(medio);

    // Llamadas recursivas
    const izquierdaOrdenada = mergeSortRecursivo(izquierda);
    const derechaOrdenada = mergeSortRecursivo(derecha);

    return merge(izquierdaOrdenada, derechaOrdenada);
}

/**
 * Ejecuta el ordenamiento concurrente usando Worker Threads.
 * Si el arreglo es pequeño, usa la versión recursiva normal.
 * Si es suficientemente grande, divide el trabajo entre dos workers.
 *
 * @param {number[]} arreglo - Arreglo a ordenar.
 * @returns {Promise<number[]>} - Promesa con el arreglo ordenado.
 */
function mergeSortConcurrente(arreglo) {
    return new Promise((resolve, reject) => {
        // Umbral mínimo para justificar concurrencia
        const UMBRAL = 5;

        if (arreglo.length <= 1) {
            return resolve(arreglo);
        }

        // Si el arreglo es pequeño, no vale la pena crear hilos
        if (arreglo.length <= UMBRAL) {
            return resolve(mergeSortRecursivo(arreglo));
        }

        const medio = Math.floor(arreglo.length / 2);
        const izquierda = arreglo.slice(0, medio);
        const derecha = arreglo.slice(medio);

        let izquierdaOrdenada = null;
        let derechaOrdenada = null;

        const workerIzquierda = new Worker(__filename, {
            workerData: izquierda
        });

        const workerDerecha = new Worker(__filename, {
            workerData: derecha
        });

        workerIzquierda.on('message', (resultado) => {
            izquierdaOrdenada = resultado;
            if (derechaOrdenada !== null) {
                resolve(merge(izquierdaOrdenada, derechaOrdenada));
            }
        });

        workerDerecha.on('message', (resultado) => {
            derechaOrdenada = resultado;
            if (izquierdaOrdenada !== null) {
                resolve(merge(izquierdaOrdenada, derechaOrdenada));
            }
        });

        workerIzquierda.on('error', reject);
        workerDerecha.on('error', reject);

        workerIzquierda.on('exit', (code) => {
            if (code !== 0) {
                reject(new Error(`Worker izquierdo finalizó con código ${code}`));
            }
        });

        workerDerecha.on('exit', (code) => {
            if (code !== 0) {
                reject(new Error(`Worker derecho finalizó con código ${code}`));
            }
        });
    });
}

/**
 * Si el archivo se ejecuta como worker, ordena los datos recibidos y devuelve el resultado.
 * Si se ejecuta como hilo principal, corre la demostración del programa.
 */
if (!isMainThread) {
    // En el worker usamos la versión recursiva normal para evitar crear workers infinitamente
    const resultado = mergeSortRecursivo(workerData);
    parentPort.postMessage(resultado);
} else {
    // Programa principal
    async function main() {
        const numeros = [38, 27, 43, 3, 9, 82, 10, 5, 12, 1, 50, 7, 18, 29];

        console.log("Arreglo original:");
        console.log(numeros);

        try {
            const resultado = await mergeSortConcurrente(numeros);

            console.log("\nArreglo ordenado:");
            console.log(resultado);
        } catch (error) {
            console.error("Ocurrió un error durante la ejecución:", error.message);
        }
    }

    main();
}