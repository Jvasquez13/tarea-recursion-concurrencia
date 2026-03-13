# Merge Sort Recursivo y Concurrente en JavaScript

## Video Explicativo: https://youtu.be/Zxqn7tzRTGw

## Descripción del proyecto
Este proyecto implementa el algoritmo de ordenamiento Merge Sort utilizando recursión y concurrencia en JavaScript con Node.js.

## Objetivo
Demostrar el uso de algoritmos recursivos y técnicas de programación concurrente mediante la resolución del problema de ordenamiento de un arreglo numérico.

## Problema abordado
El problema consiste en ordenar un arreglo de números enteros de menor a mayor.

## Solución propuesta
La solución se basa en el algoritmo Merge Sort, que divide el arreglo en dos subarreglos, los ordena recursivamente y luego los fusiona.

Para incorporar concurrencia, el programa utiliza `worker_threads`, asignando a cada mitad del arreglo un hilo distinto cuando el tamaño del problema lo justifica.

## Tecnologías utilizadas
- JavaScript
- Node.js
- Worker Threads

## Conceptos aplicados
- Recursión
- Divide y vencerás
- Programación concurrente
- Manejo de hilos

## Requisitos
Tener instalado Node.js en el sistema.

## Ejecución
Desde la terminal, ejecutar:

```bash
node mergeSortConcurrente.js
