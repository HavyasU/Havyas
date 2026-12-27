// ============================================
// Firestore CRUD Helpers & Local Storage Fallback
// ============================================
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  DocumentData,
  Firestore,
  onSnapshot,
  setDoc,
  increment,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Service, Work, Experience, Testimonial, Education, Inquiry, ClientLogo } from '@/types';
import { seedServices, seedExperiences, seedTestimonials, seedEducation } from './seedData';

interface MockRecord extends Record<string, unknown> {
  id: string;
  createdAt?: string | Date;
}

// ── LocalStorage Fallback Helper for Offline Mock CRUD ────────────
const getMockCollection = <T = MockRecord>(name: string): T[] => {
  if (typeof window === 'undefined') return [];
  const key = `mock_db_${name}`;
  let raw = localStorage.getItem(key);
  if (raw && (raw.includes('Maktoum') || raw.includes('NEOM') || raw.includes('PROFORCE') || raw.includes('Al-Rashid') || raw.includes('3D Surface Modelling'))) {
    localStorage.removeItem(key);
    raw = null;
  }
  if (!raw) {
    // Seed default data if not initialized
    let defaultData: Record<string, unknown>[] = [];
    if (name === 'services') {
      defaultData = seedServices;
    } else if (name === 'experience') {
      defaultData = seedExperiences;
    } else if (name === 'testimonials') {
      defaultData = seedTestimonials;
    } else if (name === 'inquiries') {
      defaultData = [
        { id: "1", name: "Example Contact", email: "hello@havyas.in", message: "Hi Havyas, let's build something!", status: "new", createdAt: new Date().toISOString() }
      ];
    }
    // Set auto-generated IDs
    const normalized: MockRecord[] = defaultData.map((item, index) => ({
      ...item,
      id: (index + 1).toString(),
      createdAt: (item.createdAt as string | Date | undefined) || new Date().toISOString()
    }));
    localStorage.setItem(key, JSON.stringify(normalized));
    return normalized as unknown as T[];
  }
  
  const parsed = JSON.parse(raw) as MockRecord[];
  return parsed.map((item) => {
    if (item.createdAt && typeof item.createdAt === 'string') {
      item.createdAt = new Date(item.createdAt);
    }
    return item;
  }) as unknown as T[];
};

const saveMockCollection = <T extends { id: string }>(name: string, data: T[]) => {
  if (typeof window === 'undefined') return;
  const key = `mock_db_${name}`;
  localStorage.setItem(key, JSON.stringify(data));
  window.dispatchEvent(new Event('mock-db-update'));
};

const addMockDocument = (name: string, data: Record<string, unknown>) => {
  const list = getMockCollection(name);
  const newId = Math.random().toString(36).substring(2, 9);
  const newItem: MockRecord = {
    ...data,
    id: newId,
    createdAt: new Date().toISOString(),
  };
  list.push(newItem);
  saveMockCollection(name, list);
  return newId;
};

const updateMockDocument = (name: string, id: string, data: Record<string, unknown>) => {
  const list = getMockCollection(name);
  const index = list.findIndex((item) => item.id === id);
  if (index !== -1) {
    list[index] = { ...list[index], ...data };
    saveMockCollection(name, list);
  }
};

const deleteMockDocument = (name: string, id: string) => {
  let list = getMockCollection(name);
  list = list.filter((item) => item.id !== id);
  saveMockCollection(name, list);
};

// ── Db Guard ────────────────────────────────────────────────────────
function getDb(): Firestore {
  if (!db) throw new Error('Firebase not configured. Setup .env.local with credentials.');
  return db;
}

// ── Timestamp Conversion ──────────────────────────────────────────
function convertTimestamps(data: DocumentData) {
  const result: Record<string, unknown> = { ...data };
  for (const key of Object.keys(result)) {
    if (result[key] instanceof Timestamp) {
      result[key] = (result[key] as Timestamp).toDate();
    }
  }
  return result;
}

// ── Services CRUD ──────────────────────────────────────────────────
export async function getServices(): Promise<Service[]> {
  if (!db) {
    const list = getMockCollection<Service>('services');
    return list.sort((a, b) => (a.order || 0) - (b.order || 0));
  }
  const d = getDb();
  const ref = collection(d, 'services');
  const snapshot = await getDocs(ref);
  const list = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...convertTimestamps(doc.data()),
  })) as Service[];
  return list.sort((a, b) => (a.order || 0) - (b.order || 0));
}

export async function addService(data: Omit<Service, 'id' | 'createdAt'>) {
  if (!db) {
    const list = getMockCollection<Service>('services');
    const newItem = {
      ...data,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date()
    };
    list.push(newItem);
    saveMockCollection('services', list);
    return newItem;
  }
  const d = getDb();
  return addDoc(collection(d, 'services'), { ...data, createdAt: Timestamp.now() });
}

export async function updateService(id: string, data: Partial<Service>) {
  if (!db) {
    const list = getMockCollection<Service>('services');
    const idx = list.findIndex(item => item.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...data };
      saveMockCollection('services', list);
    }
    return;
  }
  const d = getDb();
  return updateDoc(doc(d, 'services', id), data as DocumentData);
}

export async function deleteService(id: string) {
  if (!db) {
    const list = getMockCollection<Service>('services');
    const filtered = list.filter(item => item.id !== id);
    saveMockCollection('services', filtered);
    return;
  }
  const d = getDb();
  return deleteDoc(doc(d, 'services', id));
}

// ── Works / Projects CRUD ──────────────────────────────────────────
function sortWorksByOrder(works: Work[]): Work[] {
  return works.sort((a, b) => {
    const orderA = a.order !== undefined && a.order !== null ? Number(a.order) : 999;
    const orderB = b.order !== undefined && b.order !== null ? Number(b.order) : 999;
    if (orderA !== orderB) return orderA - orderB;
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });
}

export async function getWorks(): Promise<Work[]> {
  if (!db) {
    const list = getMockCollection<Work>('works');
    return sortWorksByOrder(list);
  }
  const d = getDb();
  const ref = collection(d, 'works');
  const snapshot = await getDocs(ref);
  const list = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...convertTimestamps(doc.data()),
  })) as Work[];
  return sortWorksByOrder(list);
}

export async function addWork(data: Omit<Work, 'id' | 'createdAt'>) {
  if (!db) {
    const list = getMockCollection<Work>('works');
    const newItem = {
      ...data,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date()
    };
    list.push(newItem);
    saveMockCollection('works', list);
    return newItem;
  }
  const d = getDb();
  return addDoc(collection(d, 'works'), { ...data, createdAt: Timestamp.now() });
}

export async function updateWork(id: string, data: Partial<Work>) {
  if (!db) {
    const list = getMockCollection<Work>('works');
    const idx = list.findIndex(item => item.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...data };
      saveMockCollection('works', list);
    }
    return;
  }
  const d = getDb();
  return updateDoc(doc(d, 'works', id), data as DocumentData);
}

export async function deleteWork(id: string) {
  if (!db) {
    const list = getMockCollection<Work>('works');
    const filtered = list.filter(item => item.id !== id);
    saveMockCollection('works', filtered);
    return;
  }
  const d = getDb();
  return deleteDoc(doc(d, 'works', id));
}

// ── Experience CRUD ───────────────────────────────────────────────
export async function getExperiences(): Promise<Experience[]> {
  if (!db) {
    const list = getMockCollection<Experience>('experience');
    return list.sort((a, b) => (a.order || 0) - (b.order || 0));
  }
  const d = getDb();
  const ref = collection(d, 'experience');
  const snapshot = await getDocs(ref);
  const list = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...convertTimestamps(doc.data()),
  })) as Experience[];
  return list.sort((a, b) => (a.order || 0) - (b.order || 0));
}

export async function addExperience(data: Omit<Experience, 'id' | 'createdAt'>) {
  if (!db) {
    const list = getMockCollection<Experience>('experience');
    const newItem = {
      ...data,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date()
    };
    list.push(newItem);
    saveMockCollection('experience', list);
    return newItem;
  }
  const d = getDb();
  return addDoc(collection(d, 'experience'), { ...data, createdAt: Timestamp.now() });
}

export async function updateExperience(id: string, data: Partial<Experience>) {
  if (!db) {
    const list = getMockCollection<Experience>('experience');
    const idx = list.findIndex(item => item.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...data };
      saveMockCollection('experience', list);
    }
    return;
  }
  const d = getDb();
  return updateDoc(doc(d, 'experience', id), data as DocumentData);
}

export async function deleteExperience(id: string) {
  if (!db) {
    const list = getMockCollection<Experience>('experience');
    const filtered = list.filter(item => item.id !== id);
    saveMockCollection('experience', filtered);
    return;
  }
  const d = getDb();
  return deleteDoc(doc(d, 'experience', id));
}

// ── Testimonials CRUD ─────────────────────────────────────────────
export async function getTestimonials(): Promise<Testimonial[]> {
  if (!db) {
    const list = getMockCollection<Testimonial>('testimonials');
    return list.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
  }
  const d = getDb();
  const ref = collection(d, 'testimonials');
  const snapshot = await getDocs(ref);
  const list = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...convertTimestamps(doc.data()),
  })) as Testimonial[];
  return list.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });
}

export async function addTestimonial(data: Omit<Testimonial, 'id' | 'createdAt'>) {
  if (!db) {
    const list = getMockCollection<Testimonial>('testimonials');
    const newItem = {
      ...data,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date()
    };
    list.push(newItem);
    saveMockCollection('testimonials', list);
    return newItem;
  }
  const d = getDb();
  return addDoc(collection(d, 'testimonials'), { ...data, createdAt: Timestamp.now() });
}

export async function updateTestimonial(id: string, data: Partial<Testimonial>) {
  if (!db) {
    const list = getMockCollection<Testimonial>('testimonials');
    const idx = list.findIndex(item => item.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...data };
      saveMockCollection('testimonials', list);
    }
    return;
  }
  const d = getDb();
  return updateDoc(doc(d, 'testimonials', id), data as DocumentData);
}

export async function deleteTestimonial(id: string) {
  if (!db) {
    const list = getMockCollection<Testimonial>('testimonials');
    const filtered = list.filter(item => item.id !== id);
    saveMockCollection('testimonials', filtered);
    return;
  }
  const d = getDb();
  return deleteDoc(doc(d, 'testimonials', id));
}

// ── Inquiries CRUD ────────────────────────────────────────────────
export async function getInquiries(): Promise<Inquiry[]> {
  if (!db) {
    const list = getMockCollection<Inquiry>('inquiries');
    return list.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
  }
  const d = getDb();
  const ref = collection(d, 'inquiries');
  const snapshot = await getDocs(ref);
  const list = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...convertTimestamps(doc.data()),
  })) as Inquiry[];
  return list.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });
}

export async function addInquiry(data: Omit<Inquiry, 'id' | 'createdAt' | 'status'>) {
  if (!db) {
    const list = getMockCollection<Inquiry>('inquiries');
    const newItem = {
      ...data,
      id: Math.random().toString(36).substring(2, 9),
      status: 'new' as const,
      createdAt: new Date()
    };
    list.push(newItem);
    saveMockCollection('inquiries', list);
    return newItem;
  }
  const d = getDb();
  return addDoc(collection(d, 'inquiries'), { ...data, status: 'new', createdAt: Timestamp.now() });
}

export async function updateInquiryStatus(id: string, status: Inquiry['status']) {
  if (!db) {
    const list = getMockCollection<Inquiry>('inquiries');
    const idx = list.findIndex(item => item.id === id);
    if (idx !== -1) {
      list[idx].status = status;
      saveMockCollection('inquiries', list);
    }
    return;
  }
  const d = getDb();
  return updateDoc(doc(d, 'inquiries', id), { status });
}

export async function deleteInquiry(id: string) {
  if (!db) {
    const list = getMockCollection<Inquiry>('inquiries');
    const filtered = list.filter(item => item.id !== id);
    saveMockCollection('inquiries', filtered);
    return;
  }
  const d = getDb();
  return deleteDoc(doc(d, 'inquiries', id));
}

// ── Dashboard Stats ──────────────────────────────────────────────
export async function getDashboardStats() {
  if (!db) {
    const services = getMockCollection<Service>('services');
    const works = getMockCollection<Work>('works');
    const experience = getMockCollection<Experience>('experience');
    const testimonials = getMockCollection<Testimonial>('testimonials');
    const inquiries = getMockCollection<Inquiry>('inquiries');
    const newInquiries = inquiries.filter(item => item.status === 'new').length;

    return {
      totalServices: services.length,
      totalWorks: works.length,
      totalExperience: experience.length,
      totalTestimonials: testimonials.length,
      totalInquiries: inquiries.length,
      newInquiries,
    };
  }
  const d = getDb();
  const [servicesRes, worksRes, experienceRes, testimonialsRes, inquiriesRes] =
    await Promise.allSettled([
      getDocs(collection(d, 'services')),
      getDocs(collection(d, 'works')),
      getDocs(collection(d, 'experience')),
      getDocs(collection(d, 'testimonials')),
      getDocs(collection(d, 'inquiries')),
    ]);

  const totalServices =
    servicesRes.status === 'fulfilled' ? servicesRes.value.size : 0;
  const totalWorks =
    worksRes.status === 'fulfilled' ? worksRes.value.size : 0;
  const totalExperience =
    experienceRes.status === 'fulfilled' ? experienceRes.value.size : 0;
  const totalTestimonials =
    testimonialsRes.status === 'fulfilled' ? testimonialsRes.value.size : 0;

  let totalInquiries = 0;
  let newInquiries = 0;
  if (inquiriesRes.status === 'fulfilled') {
    totalInquiries = inquiriesRes.value.size;
    newInquiries = inquiriesRes.value.docs.filter(
      (docSnap) => docSnap.data().status === 'new'
    ).length;
  }

  return {
    totalServices,
    totalWorks,
    totalExperience,
    totalTestimonials,
    totalInquiries,
    newInquiries,
  };
}

// ── Seeding ──────────────────────────────────────────────────────
export async function seedFirestore() {
  if (!db) {
    throw new Error('Firebase is not configured. Setup environment variables.');
  }

  const d = getDb();

  // 1. Seed Services - Clear existing and seed new ones to ensure database updates
  const servicesSnap = await getDocs(collection(d, 'services'));
  for (const docSnap of servicesSnap.docs) {
    await deleteDoc(doc(d, 'services', docSnap.id));
  }
  for (const service of seedServices) {
    await addDoc(collection(d, 'services'), { ...service, createdAt: Timestamp.now() });
  }

  // 2. Seed Experiences
  const expSnap = await getDocs(collection(d, 'experience'));
  if (expSnap.empty) {
    for (const exp of seedExperiences) {
      await addDoc(collection(d, 'experience'), { ...exp, createdAt: Timestamp.now() });
    }
  }

  // 3. Seed Testimonials
  const testSnap = await getDocs(collection(d, 'testimonials'));
  if (testSnap.empty) {
    for (const test of seedTestimonials) {
      await addDoc(collection(d, 'testimonials'), { ...test, createdAt: Timestamp.now() });
    }
  }
}

// ── Live Subscriptions (Admin Panel Real-time Sync) ───────────────
export function subscribeToWorks(callback: (works: Work[]) => void) {
  if (!db) {
    callback(sortWorksByOrder(getMockCollection<Work>('works')));
    const listener = () => {
      callback(sortWorksByOrder(getMockCollection<Work>('works')));
    };
    window.addEventListener('mock-db-update', listener);
    return () => window.removeEventListener('mock-db-update', listener);
  }
  const d = getDb();
  const ref = collection(d, 'works');
  return onSnapshot(ref, (snapshot) => {
    const list = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...convertTimestamps(docSnap.data()),
    })) as Work[];

    callback(sortWorksByOrder(list));
  }, (error) => {
    console.error("subscribeToWorks failed:", error);
  });
}

export function subscribeToWork(id: string, callback: (work: Work | null) => void) {
  if (!db) {
    const list = getMockCollection<Work>('works');
    const item = list.find(w => w.id === id) || null;
    callback(item);
    const listener = () => {
      const updatedList = getMockCollection<Work>('works');
      const updatedItem = updatedList.find(w => w.id === id) || null;
      callback(updatedItem);
    };
    window.addEventListener('mock-db-update', listener);
    return () => window.removeEventListener('mock-db-update', listener);
  }
  const d = getDb();
  return onSnapshot(doc(d, 'works', id), (docSnap) => {
    if (docSnap.exists()) {
      callback({ id: docSnap.id, ...convertTimestamps(docSnap.data()) } as Work);
    } else {
      callback(null);
    }
  }, (error) => {
    console.error("subscribeToWork failed:", error);
  });
}

// ── Education CRUD ───────────────────────────────────────────────
export async function getEducation(): Promise<Education[]> {
  if (!db) return getMockCollection<Education>('education').sort((a, b) => (a.order || 0) - (b.order || 0));
  const d = getDb();
  const snap = await getDocs(collection(d, 'education'));
  const list = snap.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) })) as Education[];
  return list.sort((a, b) => (a.order || 0) - (b.order || 0));
}

export async function addEducation(data: Omit<Education, 'id'>) {
  if (!db) return addMockDocument('education', data);
  const d = getDb();
  const ref = await addDoc(collection(d, 'education'), { ...data, createdAt: Timestamp.now() });
  return ref.id;
}

export async function updateEducation(id: string, data: Partial<Education>) {
  if (!db) return updateMockDocument('education', id, data);
  const d = getDb();
  await updateDoc(doc(d, 'education', id), data);
}

export async function deleteEducation(id: string) {
  if (!db) return deleteMockDocument('education', id);
  const d = getDb();
  await deleteDoc(doc(d, 'education', id));
}

export function subscribeToEducation(callback: (education: Education[]) => void) {
  if (!db) {
    callback(getMockCollection<Education>('education').sort((a, b) => (a.order || 0) - (b.order || 0)));
    const listener = () => {
      callback(getMockCollection<Education>('education').sort((a, b) => (a.order || 0) - (b.order || 0)));
    };
    window.addEventListener('mock-db-update', listener);
    return () => window.removeEventListener('mock-db-update', listener);
  }
  const d = getDb();
  const ref = collection(d, 'education');
  return onSnapshot(ref, async (snapshot) => {
    const list = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...convertTimestamps(docSnap.data()),
    })) as Education[];

    // Auto-sync seedEducation if collection is empty
    if (list.length === 0 && typeof window !== 'undefined') {
      try {
        for (const edu of seedEducation) {
          await addDoc(collection(d, 'education'), { ...edu, createdAt: Timestamp.now() });
        }
        return;
      } catch (e) {
        console.warn('Auto sync education skipped:', e);
      }
    }

    list.sort((a, b) => (a.order || 0) - (b.order || 0));
    callback(list);
  }, (error) => {
    console.error("subscribeToEducation failed:", error);
  });
}

export function subscribeToServices(callback: (services: Service[]) => void) {
  if (!db) {
    callback(getMockCollection<Service>('services').sort((a, b) => (a.order || 0) - (b.order || 0)));
    const listener = () => {
      callback(getMockCollection<Service>('services').sort((a, b) => (a.order || 0) - (b.order || 0)));
    };
    window.addEventListener('mock-db-update', listener);
    return () => window.removeEventListener('mock-db-update', listener);
  }
  const d = getDb();
  const ref = collection(d, 'services');
  return onSnapshot(ref, async (snapshot) => {
    const list = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...convertTimestamps(docSnap.data()),
    })) as Service[];

    // Auto-seed initial services only if collection is completely empty
    if (list.length === 0 && typeof window !== 'undefined') {
      try {
        for (const service of seedServices) {
          await addDoc(collection(d, 'services'), { ...service, createdAt: Timestamp.now() });
        }
        return;
      } catch (e) {
        console.warn('Auto sync services skipped:', e);
      }
    }

    list.sort((a, b) => (a.order || 0) - (b.order || 0));
    callback(list);
  }, (error) => {
    console.error("subscribeToServices failed:", error);
  });
}

export function subscribeToExperiences(callback: (experiences: Experience[]) => void) {
  if (!db) {
    callback(getMockCollection<Experience>('experience').sort((a, b) => (a.order || 0) - (b.order || 0)));
    const listener = () => {
      callback(getMockCollection<Experience>('experience').sort((a, b) => (a.order || 0) - (b.order || 0)));
    };
    window.addEventListener('mock-db-update', listener);
    return () => window.removeEventListener('mock-db-update', listener);
  }
  const d = getDb();
  const ref = collection(d, 'experience');
  return onSnapshot(ref, (snapshot) => {
    const list = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...convertTimestamps(doc.data()),
    })) as Experience[];
    list.sort((a, b) => (a.order || 0) - (b.order || 0));
    callback(list);
  }, (error) => {
    console.error("subscribeToExperiences failed:", error);
  });
}

export function subscribeToTestimonials(callback: (testimonials: Testimonial[]) => void) {
  if (!db) {
    callback(getMockCollection<Testimonial>('testimonials').sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    }));
    const listener = () => {
      callback(getMockCollection<Testimonial>('testimonials').sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      }));
    };
    window.addEventListener('mock-db-update', listener);
    return () => window.removeEventListener('mock-db-update', listener);
  }
  const d = getDb();
  const ref = collection(d, 'testimonials');
  return onSnapshot(ref, (snapshot) => {
    const list = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...convertTimestamps(doc.data()),
    })) as Testimonial[];
    list.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
    callback(list);
  }, (error) => {
    console.error("subscribeToTestimonials failed:", error);
  });
}

export function subscribeToInquiries(callback: (inquiries: Inquiry[]) => void) {
  if (!db) {
    callback(getMockCollection<Inquiry>('inquiries').sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    }));
    const listener = () => {
      callback(getMockCollection<Inquiry>('inquiries').sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      }));
    };
    window.addEventListener('mock-db-update', listener);
    return () => window.removeEventListener('mock-db-update', listener);
  }
  const d = getDb();
  const ref = collection(d, 'inquiries');
  return onSnapshot(ref, (snapshot) => {
    const list = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...convertTimestamps(doc.data()),
    })) as Inquiry[];
    list.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
    callback(list);
  }, (error) => {
    console.warn("subscribeToInquiries skipped:", error.message);
    callback([]);
  });
}

// ── Dynamic Resume Settings CRUD ────────────────────────────────────────
export function subscribeToResumeUrl(callback: (url: string) => void) {
  const getFallback = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('resume_url') || '/havyasU_Resume.pdf';
    }
    return '/havyasU_Resume.pdf';
  };

  callback(getFallback());

  if (typeof window !== 'undefined') {
    const listener = () => {
      callback(getFallback());
    };
    window.addEventListener('mock-db-update', listener);
  }

  if (!db) return () => {};

  try {
    const d = getDb();
    const ref = doc(d, 'settings', 'profile');
    return onSnapshot(
      ref,
      (snapshot) => {
        if (snapshot.exists() && snapshot.data().resumeUrl) {
          callback(snapshot.data().resumeUrl);
        } else {
          callback(getFallback());
        }
      },
      () => {
        // Fallback silently if Firestore permission is denied for settings collection
        callback(getFallback());
      }
    );
  } catch {
    callback(getFallback());
    return () => {};
  }
}

export async function updateResumeUrl(url: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('resume_url', url);
    window.dispatchEvent(new Event('mock-db-update'));
  }
  if (!db) return;
  try {
    const d = getDb();
    const ref = doc(d, 'settings', 'profile');
    await setDoc(ref, { resumeUrl: url, updatedAt: Timestamp.now() }, { merge: true });
  } catch (err) {
    console.warn("Firestore resume sync skipped (local storage updated):", err);
  }
}

// ── Cloud Analytics (Page Visits & CTA Clicks) ───────────────────
export interface AnalyticsSummary {
  pageVisits: number;
  ctaClicks: number;
  ctas: Record<string, number>;
  pages: Record<string, number>;
}

const ANALYTICS_LOCAL_KEY = 'mock_analytics_summary';

function getLocalAnalytics(): AnalyticsSummary {
  if (typeof window === 'undefined') {
    return { pageVisits: 0, ctaClicks: 0, ctas: {}, pages: {} };
  }
  try {
    const raw = localStorage.getItem(ANALYTICS_LOCAL_KEY);
    if (raw) return JSON.parse(raw) as AnalyticsSummary;
  } catch {
    // ignore invalid local storage
  }
  return { pageVisits: 0, ctaClicks: 0, ctas: {}, pages: {} };
}

function saveLocalAnalytics(data: AnalyticsSummary) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ANALYTICS_LOCAL_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event('mock-analytics-update'));
  } catch {
    // ignore storage errors
  }
}

function sanitizeMetricKey(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/^_+|_+$/g, '') || 'home';
}

export async function trackPageVisit(pathname: string) {
  const pageKey = sanitizeMetricKey(pathname === '/' ? 'home' : pathname);
  const current = getLocalAnalytics();
  current.pageVisits = (current.pageVisits || 0) + 1;
  current.pages[pageKey] = (current.pages[pageKey] || 0) + 1;
  saveLocalAnalytics(current);

  if (!db) return;
  try {
    const d = getDb();
    const ref = doc(d, 'settings', 'analytics');
    await setDoc(
      ref,
      {
        pageVisits: increment(1),
        pages: { [pageKey]: increment(1) },
        lastVisitAt: Timestamp.now(),
      },
      { merge: true }
    );
  } catch {
    // Do not disrupt visitor navigation if analytics write is blocked
  }
}

export async function trackCtaClick(ctaName: string) {
  const ctaKey = sanitizeMetricKey(ctaName);
  const current = getLocalAnalytics();
  current.ctaClicks = (current.ctaClicks || 0) + 1;
  current.ctas[ctaKey] = (current.ctas[ctaKey] || 0) + 1;
  saveLocalAnalytics(current);

  if (!db) return;
  try {
    const d = getDb();
    const ref = doc(d, 'settings', 'analytics');
    await setDoc(
      ref,
      {
        ctaClicks: increment(1),
        ctas: { [ctaKey]: increment(1) },
        lastCtaAt: Timestamp.now(),
      },
      { merge: true }
    );
  } catch {
    // Do not disrupt visitor clicks if analytics write is blocked
  }
}

export function subscribeToAnalytics(callback: (data: AnalyticsSummary) => void) {
  callback(getLocalAnalytics());

  const localListener = () => callback(getLocalAnalytics());
  if (typeof window !== 'undefined') {
    window.addEventListener('mock-analytics-update', localListener);
  }

  if (!db) {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mock-analytics-update', localListener);
      }
    };
  }

  try {
    const d = getDb();
    const ref = doc(d, 'settings', 'analytics');
    const unsub = onSnapshot(
      ref,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          callback({
            pageVisits: Number(data.pageVisits) || 0,
            ctaClicks: Number(data.ctaClicks) || 0,
            ctas: (data.ctas as Record<string, number>) || {},
            pages: (data.pages as Record<string, number>) || {},
          });
        } else {
          callback(getLocalAnalytics());
        }
      },
      () => {
        callback(getLocalAnalytics());
      }
    );
    return () => {
      unsub();
      if (typeof window !== 'undefined') {
        window.removeEventListener('mock-analytics-update', localListener);
      }
    };
  } catch {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mock-analytics-update', localListener);
      }
    };
  }
}

// ── Client Logos CRUD & Real-time Subscription (settings/clients) ─
interface StoredClientLogo {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl?: string;
  order: number;
  createdAt?: string;
}

const normalizeClientLogo = (raw: StoredClientLogo): ClientLogo => ({
  id: String(raw.id),
  name: String(raw.name || ''),
  logoUrl: String(raw.logoUrl || ''),
  websiteUrl: raw.websiteUrl ? String(raw.websiteUrl) : undefined,
  order: Number(raw.order) || 0,
  createdAt: raw.createdAt ? new Date(raw.createdAt) : undefined,
});

const sortClientLogos = (items: ClientLogo[]): ClientLogo[] =>
  [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

const readLocalClients = (): ClientLogo[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('mock_db_clients');
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredClientLogo[];
    if (!Array.isArray(parsed)) return [];
    return sortClientLogos(parsed.filter((item) => item && item.id && item.logoUrl).map(normalizeClientLogo));
  } catch {
    return [];
  }
};

const serializeClientLogos = (items: ClientLogo[]): StoredClientLogo[] =>
  sortClientLogos(items).map((item) => {
    const serialized: StoredClientLogo = {
      id: item.id,
      name: item.name.trim(),
      logoUrl: item.logoUrl.trim(),
      order: Number(item.order) || 0,
      createdAt: item.createdAt ? item.createdAt.toISOString() : new Date().toISOString(),
    };
    const trimmedUrl = item.websiteUrl?.trim();
    if (trimmedUrl) {
      serialized.websiteUrl = trimmedUrl;
    }
    return serialized;
  });

const writeLocalClients = (items: ClientLogo[]) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('mock_db_clients', JSON.stringify(serializeClientLogos(items)));
    window.dispatchEvent(new Event('mock-clients-update'));
  } catch {
    // Ignore storage quota errors
  }
};

async function readCloudClients(): Promise<ClientLogo[]> {
  if (!db) return readLocalClients();
  try {
    const d = getDb();
    const snap = await getDoc(doc(d, 'settings', 'clients'));
    if (snap.exists()) {
      const data = snap.data();
      const rawItems = Array.isArray(data?.items) ? (data.items as StoredClientLogo[]) : [];
      const normalized = sortClientLogos(
        rawItems.filter((item) => item && item.id && item.logoUrl).map(normalizeClientLogo)
      );
      writeLocalClients(normalized);
      return normalized;
    }
    return readLocalClients();
  } catch {
    return readLocalClients();
  }
}

async function writeCloudClients(items: ClientLogo[]): Promise<void> {
  const serialized = serializeClientLogos(items);
  writeLocalClients(serialized.map(normalizeClientLogo));

  if (!db) return;
  try {
    const d = getDb();
    await setDoc(
      doc(d, 'settings', 'clients'),
      {
        items: serialized,
        updatedAt: Timestamp.now(),
      },
      { merge: true }
    );
  } catch (err) {
    console.error('Failed to sync client logos to Firestore:', err);
    throw err;
  }
}

export function subscribeToClients(callback: (data: ClientLogo[]) => void) {
  callback(readLocalClients());

  const localListener = () => callback(readLocalClients());
  if (typeof window !== 'undefined') {
    window.addEventListener('mock-clients-update', localListener);
  }

  if (!db) {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mock-clients-update', localListener);
      }
    };
  }

  try {
    const d = getDb();
    const ref = doc(d, 'settings', 'clients');
    const unsub = onSnapshot(
      ref,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          const rawItems = Array.isArray(data?.items) ? (data.items as StoredClientLogo[]) : [];
          const normalized = sortClientLogos(
            rawItems.filter((item) => item && item.id && item.logoUrl).map(normalizeClientLogo)
          );
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem('mock_db_clients', JSON.stringify(serializeClientLogos(normalized)));
            } catch {
              // Ignore
            }
          }
          callback(normalized);
        } else {
          callback(readLocalClients());
        }
      },
      () => {
        callback(readLocalClients());
      }
    );
    return () => {
      unsub();
      if (typeof window !== 'undefined') {
        window.removeEventListener('mock-clients-update', localListener);
      }
    };
  } catch {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mock-clients-update', localListener);
      }
    };
  }
}

export async function addClientLogo(data: Omit<ClientLogo, 'id' | 'createdAt'>): Promise<string> {
  const existing = await readCloudClients();
  const id = `client_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const nextItem: ClientLogo = {
    id,
    name: data.name.trim(),
    logoUrl: data.logoUrl.trim(),
    websiteUrl: data.websiteUrl?.trim() || undefined,
    order: Number(data.order) || 0,
    createdAt: new Date(),
  };
  await writeCloudClients([...existing, nextItem]);
  return id;
}

export async function updateClientLogo(id: string, data: Partial<Omit<ClientLogo, 'id' | 'createdAt'>>): Promise<void> {
  const existing = await readCloudClients();
  const updated = existing.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.logoUrl !== undefined ? { logoUrl: data.logoUrl.trim() } : {}),
      ...(data.websiteUrl !== undefined ? { websiteUrl: data.websiteUrl.trim() || undefined } : {}),
      ...(data.order !== undefined ? { order: Number(data.order) || 0 } : {}),
    };
  });
  await writeCloudClients(updated);
}

export async function deleteClientLogo(id: string): Promise<void> {
  const existing = await readCloudClients();
  await writeCloudClients(existing.filter((item) => item.id !== id));
}
