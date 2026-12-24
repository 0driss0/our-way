// Único archivo que habla con Firebase. Esta configuración es pública por diseño: los datos los protege firestore.rules.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { initializeAuth, indexedDBLocalPersistence, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, onSnapshot, getDoc, setDoc, updateDoc, writeBatch, deleteField } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const app = initializeApp({
  apiKey: 'AIzaSyBYUW8W5jUHoOJdQAj8NhShrHAeIJ4hwx8',
  authDomain: 'emely-app.firebaseapp.com',
  projectId: 'emely-app',
  storageBucket: 'emely-app.firebasestorage.app',
  messagingSenderId: '556733017096',
  appId: '1:556733017096:web:5d3bcd1cc44ff2dcd3b5bd',
});
const auth = initializeAuth(app, { persistence: indexedDBLocalPersistence });
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

export const QUITAR = deleteField();
export const alCambiarSesion = f => onAuthStateChanged(auth, u => f(u?.uid ?? null));
export const entrar = (correo, clave) => signInWithEmailAndPassword(auth, correo, clave);
export const salir = () => signOut(auth);

export function escuchar(col, f, error) {
  return onSnapshot(collection(db, col), s => f(s.docs.map(d => ({ ...d.data(), id: d.id }))), error);
}
export const crear = (col, datos) => setDoc(doc(collection(db, col)), datos);
// Las claves con puntos ("votos.uid") cambian solo ese campo, así no os pisáis al editar a la vez.
export const cambiar = (col, id, datos) => updateDoc(doc(db, col, id), datos);
export const guardarAjustes = datos => setDoc(doc(db, 'ajustes', 'pareja'), datos, { merge: true });
export const borrar = (col, id) => writeBatch(db).delete(doc(db, col, id)).delete(doc(db, 'fotos', id)).commit();

export const leerFoto = async id => (await getDoc(doc(db, 'fotos', id))).data()?.img;
export const guardarFoto = (col, id, img) =>
  writeBatch(db).set(doc(db, 'fotos', id), { img }).set(doc(db, col, id), { foto: Date.now() }, { merge: true }).commit();
