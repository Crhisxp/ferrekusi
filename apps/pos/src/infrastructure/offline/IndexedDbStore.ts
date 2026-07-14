export class IndexedDbStore {
  private dbName = 'FerreKusiPOS';
  private version = 1;
  private db: IDBDatabase | null = null;

  public async open(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onupgradeneeded = () => {
        const database = request.result;
        // Almacén para caché local del catálogo
        if (!database.objectStoreNames.contains('productos')) {
          database.createObjectStore('productos', { keyPath: 'id' });
        }
        // Almacén para cola de ventas offline pendientes de sincronización
        if (!database.objectStoreNames.contains('cola_ventas_offline')) {
          database.createObjectStore('cola_ventas_offline', { keyPath: 'venta_id' });
        }
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  // --- MÉTODOS DEL CATÁLOGO DE PRODUCTOS (READ-ONLY CACHE) ---

  public async cacheProductos(productos: any[]): Promise<void> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('productos', 'readwrite');
      const store = tx.objectStore('productos');
      
      store.clear(); // Limpiar catálogo previo antes de cargar el nuevo réplica
      
      for (const p of productos) {
        store.put(p);
      }

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  public async getProductosCached(): Promise<any[]> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('productos', 'readonly');
      const store = tx.objectStore('productos');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // --- MÉTODOS DE LA COLA DE VENTAS OFFLINE (WRITE QUEUE) ---

  public async queueOfflineVenta(venta: any): Promise<void> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('cola_ventas_offline', 'readwrite');
      const store = tx.objectStore('cola_ventas_offline');
      store.put(venta);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  public async getOfflineQueue(): Promise<any[]> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('cola_ventas_offline', 'readonly');
      const store = tx.objectStore('cola_ventas_offline');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  public async dequeueOfflineVenta(ventaId: string): Promise<void> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('cola_ventas_offline', 'readwrite');
      const store = tx.objectStore('cola_ventas_offline');
      store.delete(ventaId);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}
