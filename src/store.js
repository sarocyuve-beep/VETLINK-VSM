import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { db, auth } from "./firebase";
import { collection, doc, setDoc, getDoc, updateDoc, onSnapshot, query, where, getDocs, writeBatch } from "firebase/firestore";
import * as Device from "expo-device";
import { ROLES, provinceOfDistrict, KNOWN_PRACTITIONERS, SEED_FARMERS, SEED_USERS, PROTOCOL, PROTOCOL_META, serviceCollection, SERVICE_TYPES } from "./data";
import { today, addDays, genFarmerId, genAnimalId, genAiId, computeAlerts, uploadToCloudinary, findPotentialDuplicateFarmers, genServiceId } from "./utils";

const VetlinkContext = createContext(null);

export function VetlinkProvider({ children }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [user, setUser] = useState(null);
  const [currentRole, setCurrentRole] = useState(null);
  const [currentPractitioner, setCurrentPractitioner] = useState(null);
  const [currentDistrict, setCurrentDistrict] = useState(null);
  const [currentSector, setCurrentSector] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [farmers, setFarmers] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [services, setServices] = useState([]);
  const [aiRecords, setAiRecords] = useState([]);
  const [pdRecords, setPdRecords] = useState([]);
  const [calvingRecords, setCalvingRecords] = useState([]);
  const [correctiveActions, setCorrectiveActions] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [syncError, setSyncError] = useState(null);
  const [syncInfo, setSyncInfo] = useState({});

  const alerts = useMemo(() => {
    return computeAlerts({ animals, aiRecords, pdRecords, calvingRecords, services });
  }, [animals, aiRecords, pdRecords, calvingRecords, services]);

  const fetchProfile = async (fbUser) => {
    try {
      const userDoc = await getDoc(doc(db, "users", fbUser.uid));
      if (userDoc.exists()) {
        const profile = userDoc.data();
        setUser({ uid: fbUser.uid, email: fbUser.email, ...profile });
        setCurrentRole(profile.role);
        setCurrentDistrict(profile.district);
        if (profile.sector) setCurrentSector(profile.sector);
        else setCurrentSector(null);
        if (profile.role === "Umuganga (Practitioner)") setCurrentPractitioner(profile.name);
        return profile;
      }
    } catch (err) { console.warn("Profile fetch error:", err.message); }
    return null;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) await fetchProfile(fbUser);
      else { setUser(null); setCurrentRole(null); }
      setIsHydrated(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user || isDemoMode) return;
    const onErr = (err) => setSyncError(err.message);

    const sync = (col, setter) => {
      let q = collection(db, col);
      // Personal & Geo Limitation
      if (currentRole === "DARO") {
        q = query(q, where("district", "==", currentDistrict));
      } else if (currentRole === "SARO") {
        q = query(q, where("district", "==", currentDistrict), where("sector", "==", user.sector));
      } else if (currentRole === "VSM") {
        if (user.sectors && user.sectors.length > 0) {
          q = query(q, where("district", "==", currentDistrict), where("sector", "in", user.sectors));
        } else {
          q = query(q, where("district", "==", currentDistrict));
        }
      } else if (currentRole === "Umuganga (Practitioner)") {
        if (col === "farmers" || col === "animals" || col === "users") {
          q = query(q, where("district", "==", currentDistrict));
        } else {
          q = query(q, where("practitioner", "==", currentPractitioner));
        }
      }

      return onSnapshot(q, { includeMetadataChanges: true }, (s) => {
        setter(s.docs.map(d => ({
          ...d.data(),
          id: d.id,
          _synced: !d.metadata.hasPendingWrites
        })));
        setSyncInfo((prev) => ({ ...prev, [col]: { count: s.size, fromCache: s.metadata.fromCache } }));
      }, (err) => setSyncError(`${col}: ${err.message}`));
    };

    const unsubs = [
      sync("farmers", setFarmers), sync("animals", setAnimals),
      sync("services", setServices), sync("aiRecords", setAiRecords),
      sync("pdRecords", setPdRecords), sync("calvingRecords", setCalvingRecords),
      sync("corrective_actions", setCorrectiveActions),
      onSnapshot(collection(db, "users"), (s) => {
        const list = s.docs.map(d => ({ uid: d.id, ...d.data() }));
        let filtered = list;
        if (currentRole === "DARO") filtered = list.filter(u => u.district === currentDistrict);
        else if (currentRole === "SARO") filtered = list.filter(u => u.district === currentDistrict && u.sector === user.sector);
        else if (currentRole === "VSM") filtered = list.filter(u => u.district === currentDistrict && (u.vsmCompanyUid === user.uid || u.vsmCompany === user.name));
        else if (currentRole === "Umuganga (Practitioner)") filtered = list.filter(u => u.uid === user.uid);
        setAllUsers(currentRole === "ADMIN" ? list : filtered);
      }, onErr)
    ];
    return () => unsubs.forEach(u => u());
  }, [user, currentRole, currentDistrict, isDemoMode]);

  const seedCloud = async () => {
    try {
      const batch = writeBatch(db);
      const districts = ["Musanze", "Gakenke", "Burera", "Rulindo", "Gicumbi"];
      const musanzeSectors = ["Busogo", "Muhoza", "Kinigi", "Cyuve", "Gacaca", "Shingiro", "Gataraga", "Musanze", "Nkotsi", "Nyange"];

      // 1. Seed Aborozi 15
      for (let i = 1; i <= 15; i++) {
        const fId = `F-DEMO-${i}`;
        const dist = districts[i % 5];
        const sect = dist === "Musanze" ? musanzeSectors[i % musanzeSectors.length] : "Muhoza";
        batch.set(doc(db, "farmers", fId), {
          id: fId, name: `Umworozi Mwiza ${i}`, gender: i % 2 === 0 ? "F" : "M",
          nationalId: `11990800112233${i}${i}`, phone: `0780000${i}${i}`,
          district: dist, sector: sect, cell: "Akagari ka Demo", village: "Umudugudu",
          status: "active", createdAt: today(), province: provinceOfDistrict(dist)
        });

        for (let j = 1; j <= 2; j++) {
          const aId = `A-DEMO-${i}-${j}`;
          // j===1 igumana IDs zayo za kera (nta duplicates); j===2 ifite suffix, kugira ngo itandika hejuru ya j===1
          const sfx = j === 1 ? "" : "-2";
          batch.set(doc(db, "animals", aId), {
            id: aId, farmerId: fId, name: `Inka-${i}-${j}`,
            species: "Inka", sex: "F", dob: "2022-05-20", status: "alive", createdAt: today(),
            breed: "Local", earTag: `RW-TAG-00${i}${j}`
          });

          // 2. Seed Services across all types
          const typeMod = i % 5;
          if (typeMod === 0 || (i % 4 === 0)) { // Ensure AI exists for Calving too
            // AI
            const svcId = `SVC-AI-DEMO-${i}${sfx}`;
            batch.set(doc(db, "services", svcId), {
              id: svcId, farmerId: fId, animalId: aId, type: "AI", date: today(),
              status: "SARO Verified", createdAt: today(), practitioner: "Dr. Rutaremara"
            });
            const aiId = `AI-DEMO-${i}${sfx}`;
            batch.set(doc(db, "aiRecords", aiId), {
              id: aiId, serviceId: svcId, animalId: aId, farmerId: fId,
              date: today(), bullCode: "BULL-007", breed: "Friesian", bullBreed: "Friesian"
            });
            // Update animal breed and earTag
            batch.set(doc(db, "animals", aId), {
              id: aId, farmerId: fId, name: `Inka-${i}-${j}`,
              species: "Inka", sex: "F", dob: "2022-05-20", status: "alive", createdAt: today(),
              breed: "Crossbreed", earTag: `RW-TAG-00${i}${j}`
            });
          }

          if (typeMod === 1) {
            // PD
            const svcId = `SVC-PD-DEMO-${i}${sfx}`;
            batch.set(doc(db, "services", svcId), {
              id: svcId, farmerId: fId, animalId: aId, type: "PD", date: today(),
              status: "SARO Verified", createdAt: today(), practitioner: "Dr. Rutaremara"
            });
            const pdId = `PD-DEMO-${i}${sfx}`;
            batch.set(doc(db, "pdRecords", pdId), {
              id: pdId, serviceId: svcId, animalId: aId, farmerId: fId,
              date: today(), result: "Positive", method: "Palpation"
            });
          } else if (typeMod === 2) {
            // Gukingira
            const svcId = `SVC-VAC-DEMO-${i}${sfx}`;
            batch.set(doc(db, "services", svcId), {
              id: svcId, farmerId: fId, animalId: aId, type: "Gukingira", date: today(),
              status: "SARO Verified", createdAt: today(), practitioner: "Dr. Rutaremara",
              fields: { vaccineProduct: "RVF" }
            });
          } else if (typeMod === 3) {
            // Kuvura
            const svcId = `SVC-TRT-DEMO-${i}${sfx}`;
            batch.set(doc(db, "services", svcId), {
              id: svcId, farmerId: fId, animalId: aId, type: "Kuvura", date: today(),
              status: "SARO Verified", createdAt: today(), practitioner: "Dr. Rutaremara",
              fields: { diagnosis: "East Coast Fever", treatment: "Buparvaquone" }
            });
          } else if (typeMod === 4 && !(i % 4 === 0)) {
            // Ikindi (Other)
            const svcId = `SVC-OTH-DEMO-${i}${sfx}`;
            batch.set(doc(db, "services", svcId), {
              id: svcId, farmerId: fId, animalId: aId, type: "Ikindi", date: today(),
              status: "SARO Verified", createdAt: today(), practitioner: "Dr. Rutaremara",
              fields: { description: "Gukura amahembe" }
            });
          }

        // Seed a few Calving records for AI cows
        if (i % 4 === 0 && j === 1) {
          const cId = `CALV-DEMO-${i}`;
          batch.set(doc(db, "calvingRecords", cId), {
            id: cId, farmerId: fId, animalId: aId, date: today(),
            calfCount: 1, calfIds: [`A-CALF-${i}`], aiId: `AI-DEMO-${i}`
          });
          batch.set(doc(db, "animals", `A-CALF-${i}`), {
            id: `A-CALF-${i}`, farmerId: fId, name: `Inyana-ya-${i}`,
            species: "Inka", sex: "F", dob: today(), status: "alive", createdAt: today(),
            breed: "Friesian", earTag: `RW-CALF-00${i}`
          });
        }
      }
    }

    // 3. Seed Users
      const testUsers = [
        { name: "VSM Musanze Ltd", role: "VSM", legalRep: "Habimana Jean Paul", tin: "101234567", district: "Musanze", sectors: ["Muhoza", "Busogo", "Kinigi"], phone: "0789000111", status: "Approved" },
        { name: "Habyarimana Eric", role: "SARO", district: "Musanze", sector: "Busogo", phone: "0788777888", status: "Approved" },
        { name: "Dr. Rutaremara", role: "Umuganga (Practitioner)", district: "Musanze", license: "RVC-P-001", phone: "0785111111", vsmCompany: "VSM Musanze Ltd", status: "Approved" },
        { name: "Dr. Kwizera Aimable", role: "Umuganga (Practitioner)", district: "Musanze", license: "RVC-P-002", phone: "0788111222", vsmCompany: "VSM Musanze Ltd", status: "Approved" },
        { name: "Dr. Uwizeye Jean", role: "Umuganga (Practitioner)", district: "Musanze", license: "RVC-P-003", phone: "0788999000", vsmCompany: "VSM Musanze Ltd", status: "Approved" },
        { name: "Mukamana Solange", role: "SARO", district: "Musanze", sector: "Muhoza", phone: "0780000123", status: "Approved" },
        { name: "Dushime Marie", role: "DARO", district: "Musanze", phone: "0788555666", status: "Approved" }
      ];

      for (const u of testUsers) {
        const uId = `TEST-UID-${u.role.substring(0,3)}-${u.phone}`;
        batch.set(doc(db, "users", uId), { ...u, uid: uId, createdAt: today() });
        if (u.role === "VSM") {
          batch.set(doc(db, "vsm_companies", uId), {
            uid: uId,
            name: u.name,
            legalRep: u.legalRep || "",
            tin: u.tin || "",
            district: u.district,
            sectors: u.sectors || [],
            status: u.status || "Approved",
            createdAt: today()
          });
        }
      }
      await batch.commit();
      return true;
    } catch (e) {
      console.error("Seed error:", e);
      throw e;
    }
  };

  const login = async (email, password) => {
    const res = await signInWithEmailAndPassword(auth, email.trim(), password);
    const profile = await fetchProfile(res.user);
    if (!profile) {
      await signOut(auth);
      throw new Error("Nta makuru ya konti yabonetse muri sisitemu. Baza ushinzwe sisitemu (DARO/ADMIN).");
    }
    if (profile?.status === "Pending") {
      await signOut(auth);
      throw new Error("Konti yawe irategereje kwemezwa (Pending). Baza ushinzwe sisitemu.");
    }
    // Gufata phone/device information
    try {
      await updateDoc(doc(db, "users", res.user.uid), {
        lastDevice: `${Device.deviceName} (${Device.modelName})`,
        lastVersion: "0.1.2",
        updatedAt: new Date().toISOString()
      });
    } catch (e) { console.warn("Device sync error:", e.message); }
    return res.user;
  };

  const register = async (email, password, profile) => {
    const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const profileData = {
      uid: res.user.uid, email: email.trim(), ...profile,
      status: (profile.role === "DARO" || profile.role === "ADMIN") ? "Approved" : "Pending",
      createdAt: today()
    };
    await setDoc(doc(db, "users", res.user.uid), profileData);

    // VSM zishyira muri "vsm_companies" — directory rusange (bisoma buri wese,
    // ndetse n'utaramaze kwemezwa) kugira ngo abaganga babashe kuyihitamo kuri
    // lisiti igihe biyandikisha, aho kuyandika mu ntoki (byatumaga VSM itabona
    // abaganga bayo — reba Section 3: controlled lists).
    if (profile.role === "VSM") {
      await setDoc(doc(db, "vsm_companies", res.user.uid), {
        uid: res.user.uid,
        name: profile.name,
        legalRep: profile.legalRep || "",
        tin: profile.tin || "",
        district: profile.district || "",
        sectors: profile.sectors || [],
        status: profileData.status,
        createdAt: today(),
      });
    }

    if (profileData.status === "Approved") {
      setUser({ ...res.user, ...profileData });
      setCurrentRole(profileData.role);
    } else { await signOut(auth); }
    return res.user;
  };

  const logout = () => {
    signOut(auth);
    setUser(null);
    setCurrentRole(null);
    setCurrentPractitioner(null);
    setCurrentDistrict(null);
    setCurrentSector(null);
    setIsDemoMode(false);
    setFarmers([]);
    setAnimals([]);
    setServices([]);
    setAiRecords([]);
    setPdRecords([]);
    setCalvingRecords([]);
    setCorrectiveActions([]);
    setAllUsers([]);
    setSyncError(null);
    setSyncInfo({});
  };

  const enterDemo = (role) => {
    setIsDemoMode(true);
    const demoUser = {
      uid: `DEMO-UID-${role}`,
      email: `demo-${role.toLowerCase()}@vetlink.rw`,
      name: `Demo ${role}`,
      role: role,
      district: "Musanze",
      status: "Approved"
    };

    let practitionerName = "Dr. Rutaremara (Demo)";
    if (role === "Umuganga (Practitioner)") {
      demoUser.name = practitionerName;
      demoUser.license = "RVC-P-DEMO";
      demoUser.vsmCompany = "VSM Musanze Ltd";
      setCurrentPractitioner(demoUser.name);
    } else if (role === "SARO") {
      demoUser.sector = "Busogo";
    } else if (role === "VSM") {
      demoUser.sectors = ["Busogo", "Muhoza"];
    }

    // 1. Aborozi b'icyitegererezo
    const demoFarmers = SEED_FARMERS.map(f => ({ ...f, id: `F-DEMO-${f.phone.slice(-4)}`, _synced: true }));
    setFarmers(demoFarmers);

    // 2. Amatungo y'icyitegererezo
    const demoAnimals = demoFarmers.flatMap((f, i) => [
      { id: `A-DEMO-${i}1`, farmerId: f.id, name: `Inka ya ${f.name.split(' ')[0]}`, species: "Inka", breed: "Crossbreed", sex: "F", dob: "2022-01-15", earTag: `RW-TAG-${i}1`, _synced: true },
      { id: `A-DEMO-${i}2`, farmerId: f.id, name: `Inka ya ${f.name.split(' ')[0]} 2`, species: "Inka", breed: "Local", sex: "F", dob: "2021-08-10", earTag: `RW-TAG-${i}2`, _synced: true }
    ]);
    setAnimals(demoAnimals);

    // 3. AI Records (Demo)
    const demoAi = [
      { id: 'AI-DEMO-1', animalId: demoAnimals[0].id, farmerId: demoFarmers[0].id, date: '2024-01-10', bull: 'BULL-007', bullBreed: 'Friesian', status: 'SARO Verified', practitioner: practitionerName, _synced: true },
      { id: 'AI-DEMO-2', animalId: demoAnimals[2].id, farmerId: demoFarmers[1].id, date: '2024-02-15', bull: 'BULL-008', bullBreed: 'Jersey', status: 'SARO Verified', practitioner: practitionerName, _synced: true }
    ];
    setAiRecords(demoAi);

    // 4. PD Records (Demo)
    const demoPd = [
      { id: 'PD-DEMO-1', aiId: 'AI-DEMO-1', animalId: demoAnimals[0].id, farmerId: demoFarmers[0].id, date: '2024-04-10', result: 'Pregnant', method: 'Palpation', status: 'SARO Verified', practitioner: practitionerName, _synced: true }
    ];
    setPdRecords(demoPd);

    // 5. Calving Records (Demo)
    const demoCalving = [
      { id: 'CALV-DEMO-1', aiId: 'AI-DEMO-1', animalId: demoAnimals[0].id, farmerId: demoFarmers[0].id, date: '2024-10-15', calfCount: 1, calfIds: ['A-CALF-DEMO-1'], outcome: 'Byagenze neza', status: 'SARO Verified', practitioner: practitionerName, _synced: true }
    ];
    setCalvingRecords(demoCalving);

    // Ongeramo inyana yavutse mu rutonde rw'amatungo
    const newCalf = { id: 'A-CALF-DEMO-1', farmerId: demoFarmers[0].id, name: 'Inyana-Demo', species: 'Inka', sex: 'F', dob: '2024-10-15', breed: 'Friesian', earTag: 'RW-CALF-01', _synced: true };
    setAnimals([...demoAnimals, newCalf]);

    // Ongeramo Services zose zikenewe kuri raporo kugira ngo amakuru ahure
    const demoServices = [
      { id: 'SVC-AI-1', animalId: demoAnimals[0].id, farmerId: demoFarmers[0].id, type: 'AI', date: '2024-01-10', status: 'SARO Verified', practitioner: practitionerName, _synced: true },
      { id: 'SVC-AI-2', animalId: demoAnimals[2].id, farmerId: demoFarmers[1].id, type: 'AI', date: '2024-02-15', status: 'SARO Verified', practitioner: practitionerName, _synced: true },
      { id: 'SVC-PD-1', animalId: demoAnimals[0].id, farmerId: demoFarmers[0].id, type: 'PD', date: '2024-04-10', status: 'SARO Verified', practitioner: practitionerName, _synced: true },
      { id: 'SVC-CALV-1', animalId: demoAnimals[0].id, farmerId: demoFarmers[0].id, type: 'Calving', date: '2024-10-15', status: 'SARO Verified', practitioner: practitionerName, _synced: true }
    ];
    setServices(demoServices);

    setUser(demoUser);
    setCurrentRole(role);
    setCurrentDistrict("Musanze");
    setCurrentSector(demoUser.sector || null);
  };

  /* =====================================================================
     addService — ibika service header (Section 6) + detail record muri
     collection yayo bwite (Section 30) + evidence (Section 25).
     payload: array cyangwa object; buri item ifite:
       { type, farmerId, animalId, date, status, fields, evidenceUris[], evidenceType }
     ===================================================================== */
  const addService = async (payload) => {
    const list = Array.isArray(payload) ? payload : [payload];

    for (const d of list) {
      const status = d.status || "Submitted";
      const prefix = SERVICE_TYPES[d.type]?.prefix || "SVC";
      const svcId = genServiceId(prefix);

      // 1. Evidence (Cloudinary) — offline: ibimenyetso bisigara mu local uri
      let evidence = [];
      for (const uri of (d.evidenceUris || [])) {
        try {
          const url = isDemoMode ? uri : await uploadToCloudinary(uri);
          evidence.push({
            id: `EV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            url,
            type: d.evidenceType || "Ifoto (Photo)",
            description: `${d.type} — ${d.date}`,
            timestamp: today(),
            uploadedBy: currentPractitioner || user?.email || "System",
            verificationStatus: "Pending",
          });
        } catch (e) {
          console.warn("Evidence upload failed, saved locally:", e.message);
          evidence.push({ id: `EV-LOCAL-${Date.now()}`, url: uri, type: d.evidenceType || "Ifoto (Photo)", timestamp: today(), uploadedBy: currentPractitioner, _pendingUpload: true });
        }
      }

      // 2. Service header (Section 6)
      const svcData = {
        id: svcId,
        type: d.type,
        farmerId: d.farmerId || "",
        animalId: d.animalId || "",
        date: d.date,
        fields: d.fields || {},
        evidence,
        status,
        practitioner: currentPractitioner || user?.name || "",
        vsmCompany: user?.vsmCompany || "",
        district: user?.district || currentDistrict || "",
        sector: user?.sector || "",
        species: (animals.find(a => a.id === d.animalId) || {}).species || "",
        protocolId: PROTOCOL_META.protocolId,
        deviceInfo: `${Device.deviceName} (${Device.modelName})`,
        createdAt: today(),
        createdBy: user?.uid || "demo",
        updatedAt: today(),
        _synced: !isDemoMode,
      };

      if (isDemoMode) setServices(prev => [...prev, svcData]);
      else await setDoc(doc(db, "services", svcId), svcData);

      // 3. Detail record muri collection yihariye (Section 30)
      const col = serviceCollection(d.type);
      const f = d.fields || {};
      const base = {
        serviceId: svcId,
        farmerId: d.farmerId || "",
        animalId: d.animalId || "",
        district: user?.district || currentDistrict || "",
        sector: user?.sector || "",
        date: d.date,
        status,
        practitioner: currentPractitioner || "",
        deviceInfo: `${Device.deviceName} (${Device.modelName})`,
        createdAt: today(),
        _synced: !isDemoMode,
      };

      if (d.type === "AI") {
        const aiId = isDemoMode ? `AI-LOCAL-${stamp}` : genAiId(d.animalId, d.date, aiRecords.map(r => r.id));
        const aiData = {
          ...base, ...f, id: aiId,
          bull: f.bull || "", bullCode: f.bull || "",
          breed: f.bullBreed || "", bullBreed: f.bullBreed || "",
          inseminator: f.inseminator || currentPractitioner || "",
          pdDueFrom: addDays(d.date, PROTOCOL.pdWindowStartDays),
          pdDueTo: addDays(d.date, PROTOCOL.pdWindowEndDays),
          expectedCalvingDate: addDays(d.date, PROTOCOL.gestationDays),
          expectedHeatReturn: addDays(d.date, PROTOCOL.heatReturnAvgDays),
          pregnancyStatus: "Pending",
        };
        if (isDemoMode) setAiRecords(prev => [...prev, aiData]);
        else await setDoc(doc(db, "aiRecords", aiId), aiData);
      }

      else if (d.type === "PD") {
        const pdId = isDemoMode ? `PD-LOCAL-${stamp}` : `PD-${stamp}`;
        const pdData = { ...base, ...f, id: pdId, aiId: f.aiId || "" };
        if (isDemoMode) setPdRecords(prev => [...prev, pdData]);
        else await setDoc(doc(db, "pdRecords", pdId), pdData);

        // Section 35: PD ihindura pregnancy status kuri AI record
        if (f.aiId) {
          const patch = {
            pregnancyStatus: f.result === "Pregnant" ? "Confirmed" : f.result === "Not pregnant" ? "Closed" : "Inconclusive",
            pdId,
            pdDate: d.date,
            pdResult: f.result || "",
            expectedCalvingDate: f.expectedCalvingDate || addDays(d.date, 0),
          };
          if (isDemoMode) setAiRecords(prev => prev.map(a => a.id === f.aiId ? { ...a, ...patch } : a));
          else { try { await updateDoc(doc(db, "aiRecords", f.aiId), patch); } catch (e) { console.warn("AI patch:", e.message); } }
        }
      }

      else if (d.type === "Calving") {
        const cId = isDemoMode ? `CALV-LOCAL-${stamp}` : `CALV-${stamp}`;
        const cData = { ...base, ...f, id: cId, aiId: f.aiId || "", calfCount: Number(f.calfCount || 0), calfIds: [] };
        if (isDemoMode) setCalvingRecords(prev => [...prev, cData]);
        else await setDoc(doc(db, "calvingRecords", cId), cData);
      }

      else if (d.type === "Calf Registration") {
        const calvingId = f.calvingId || "";
        const calving = calvingRecords.find(c => c.id === calvingId);
        const dam = animals.find(a => a.id === (calving?.animalId || d.animalId));
        const ai = aiRecords.find(a => a.id === calving?.aiId);
        const calfId = genAnimalId(d.farmerId, f.earTag || "", animals.map(a => a.id));
        const calfData = {
          id: calfId,
          farmerId: d.farmerId,
          calvingId,
          name: f.name || "",
          earTag: f.earTag || "",
          sex: f.sex || "",
          dob: f.dob || d.date,
          birthWeight: f.birthWeight || "",
          birthCondition: f.birthCondition || "",
          coatColor: f.coatColor || "",
          breed: f.breed || ai?.bullBreed || "",
          breedPct: f.breedPct || "",
          species: dam?.species || "Inka",
          damId: dam?.id || "",
          damName: f.damName || dam?.name || "",
          sireId: ai?.bull || f.sireEarTag || "",
          sireName: f.sireName || ai?.bullName || ai?.bull || "",
          sireBreed: f.sireBreed || ai?.bullBreed || "",
          certificateNumber: f.certificateNumber || "",
          previousAiCertificateNo: f.previousAiCertificateNo || "",
          birthSource: "Yavukiye ku rwuri (Born on farm)",
          ownershipStatus: "Uwe bwite (Owned)",
          district: dam?.district || user?.district || "",
          sector: dam?.sector || "",
          cell: dam?.cell || "",
          village: dam?.village || "",
          status: "Muzima (Alive)",
          serviceId: svcId,
          createdAt: today(),
          _synced: !isDemoMode,
        };

        if (isDemoMode) {
          setAnimals(prev => [...prev, calfData]);
          setCalvingRecords(prev => prev.map(c => c.id === calvingId ? { ...c, calfIds: [...(c.calfIds || []), calfId] } : c));
        } else {
          await setDoc(doc(db, "animals", calfId), calfData);
          await setDoc(doc(db, "calves", calfId), { ...base, ...f, id: calfId, damId: calfData.damId, sireName: calfData.sireName });
          if (calvingId) {
            try {
              const ref = doc(db, "calvingRecords", calvingId);
              const snap = await getDoc(ref);
              if (snap.exists()) await updateDoc(ref, { calfIds: [...(snap.data().calfIds || []), calfId] });
            } catch (e) { console.warn("Calving link:", e.message); }
          }
        }
      }

      // Standard tools: treatments, vaccinations, deworming, surveillance,
      // laboratory, autopsies, procedures, advisory, insurance, inspections,
      // pharmacy_inspections, certificates, et_records, breeding_selection
      else if (col && col !== "services" && !isDemoMode) {
        const detailId = `${col.toUpperCase().slice(0, 4)}-${stamp}`;
        try { await setDoc(doc(db, col, detailId), { ...base, ...f, id: detailId }); }
        catch (e) { console.warn("Detail record:", col, e.message); }
      }

      // 4. Audit log (Section 39)
      if (!isDemoMode) {
        try {
          await setDoc(doc(db, "audit_logs", `LOG-${stamp}`), {
            id: `LOG-${stamp}`, recordId: svcId, recordType: d.type,
            action: status === "Draft" ? "create-draft" : "submit",
            by: user?.uid || "", byName: currentPractitioner || user?.email || "",
            at: new Date().toISOString(),
          });
        } catch (e) { /* audit ntigomba guhagarika serivisi */ }
      }
    }
  };

  /* ---------------- Animal Master Record (Section 8) ---------------- */
  const addAnimal = async (d) => {
    const duplicates = (animals || []).filter(
      (a) => a.farmerId === d.farmerId && a.earTag && d.earTag &&
        String(a.earTag).trim().toLowerCase() === String(d.earTag).trim().toLowerCase()
    );
    const farmer = (farmers || []).find((f) => f.id === d.farmerId) || {};
    const id = genAnimalId(d.farmerId, d.earTag, animals.map((a) => a.id));

    let imageUrl = d.image;
    if (!isDemoMode && imageUrl && (String(imageUrl).startsWith("file://") || String(imageUrl).startsWith("content://"))) {
      try { imageUrl = await uploadToCloudinary(imageUrl); }
      catch (e) { console.warn("Animal image upload failed:", e.message); }
    }

    // Amafoto y'ubwishingizi/microchip (urubavu rw'ibumoso, iburyo, imbere) nayo yoherezwa kuri Cloudinary
    let insData = d.insurance_and_microchip;
    if (!isDemoMode && insData) {
      insData = { ...insData };
      for (const k of ["photo_left", "photo_right", "photo_front"]) {
        const u = insData[k];
        if (u && (String(u).startsWith("file://") || String(u).startsWith("content://"))) {
          try { insData[k] = await uploadToCloudinary(u); }
          catch (e) { console.warn(`Animal ${k} upload failed:`, e.message); }
        }
      }
    }

    const data = {
      ...d,
      id,
      image: imageUrl || null,
      ...(insData ? { insurance_and_microchip: insData } : {}),
      status: d.status || "Muzima (Alive)",
      ownershipStatus: d.ownershipStatus || "Uwe bwite (Owned)",
      district: farmer.district || d.district || "",
      sector: farmer.sector || d.sector || "",
      cell: farmer.cell || d.cell || "",
      village: farmer.village || d.village || "",
      deviceInfo: `${Device.deviceName} (${Device.modelName})`,
      createdAt: today(),
      createdBy: user?.uid || "demo",
      _synced: !isDemoMode,
    };

    if (isDemoMode) { setAnimals((prev) => [...prev, data]); return { id, duplicates }; }
    await setDoc(doc(db, "animals", id), data);
    return { id, duplicates };
  };

  /* ---------------- Corrective actions (Section 27) ---------------- */
  const addCorrectiveAction = async ({ recordId, issueType, description, assignedTo }) => {
    const id = `CA-${Date.now()}`;
    const data = {
      id, recordId, issueType: issueType || "Data", description,
      raisedBy: currentRole || "System", raisedByName: currentPractitioner || user?.email || "",
      assignedTo: assignedTo || "", dueDate: addDays(today(), PROTOCOL.correctiveActionDueDays),
      status: "Open", createdAt: today(),
    };
    if (isDemoMode) return data;
    await setDoc(doc(db, "corrective_actions", id), data);
    return data;
  };

  const addAI = async (lines) => {
    if (isDemoMode) {
      const newRecords = lines.map(l => ({
        ...l,
        id: `AI-LOCAL-${Date.now()}-${Math.random()}`,
        status: "Submitted",
        practitioner: currentPractitioner,
        _synced: false
      }));
      setAiRecords(prev => [...prev, ...newRecords]);

      // Also add to services for the report
      const newSvcs = lines.map(l => ({
        id: `SVC-AI-LOCAL-${Date.now()}-${Math.random()}`,
        farmerId: l.farmerId,
        animalId: l.animalId,
        type: "AI",
        date: l.date,
        status: "Submitted",
        practitioner: currentPractitioner,
        createdAt: today(),
        _synced: false
      }));
      setServices(prev => [...prev, ...newSvcs]);
      return;
    }
    for (const l of lines) {
      const id = genAiId(l.animalId, l.date, aiRecords.map(r => r.id));
      const svcId = genServiceId("AI");

      let evidence = [];
      if (l.image) {
        const url = await uploadToCloudinary(l.image);
        evidence.push({
          id: `EV-${Date.now()}`,
          url,
          type: "AI Certificate",
          timestamp: today(),
          uploadedBy: currentPractitioner
        });
      }

      const aiData = { ...l, id, serviceId: svcId, createdAt: today() };
      delete aiData.image;

      await setDoc(doc(db, "services", svcId), {
        id: svcId, farmerId: l.farmerId, animalId: l.animalId, type: "AI",
        date: l.date, status: "Submitted", practitioner: currentPractitioner,
        evidence, deviceInfo: `${Device.deviceName} (${Device.modelName})`,
        createdAt: today(), _synced: true
      });
      await setDoc(doc(db, "aiRecords", id), {
        ...aiData,
        deviceInfo: `${Device.deviceName} (${Device.modelName})`,
        _synced: true
      });
    }
  };

  const addPD = async (data) => {
    const ai = aiRecords.find(a => a.id === data.aiId);
    const animalId = ai?.animalId || data.animalId || "";
    const farmerId = ai?.farmerId || data.farmerId || "";

    if (isDemoMode) {
      const id = `PD-LOCAL-${Date.now()}`;
      const newPd = { ...data, id, animalId, farmerId, practitioner: currentPractitioner, _synced: false };
      setPdRecords(prev => [...prev, newPd]);

      setServices(prev => [...prev, {
        id: `SVC-PD-LOCAL-${Date.now()}`,
        farmerId,
        animalId,
        type: "PD",
        date: data.date,
        status: "Submitted",
        practitioner: currentPractitioner,
        createdAt: today(),
        _synced: false
      }]);
      return;
    }

    const id = `PD-${Date.now()}`;
    const svcId = genServiceId("PD");

    let evidence = [];
    if (data.image) {
      try {
        const url = await uploadToCloudinary(data.image);
        evidence.push({
          id: `EV-${Date.now()}`,
          url,
          type: "PD Record",
          timestamp: today(),
          uploadedBy: currentPractitioner
        });
      } catch (e) {
        console.warn("PD Evidence upload failed:", e.message);
      }
    }

    const pdData = { ...data, id, animalId, farmerId, serviceId: svcId, practitioner: currentPractitioner, createdAt: today() };
    delete pdData.image;

    await setDoc(doc(db, "services", svcId), {
      id: svcId, farmerId, animalId, type: "PD",
      date: data.date, status: "Submitted", practitioner: currentPractitioner,
      evidence, deviceInfo: `${Device.deviceName} (${Device.modelName})`,
      createdAt: today(), _synced: true
    });
    await setDoc(doc(db, "pdRecords", id), {
      ...pdData,
      deviceInfo: `${Device.deviceName} (${Device.modelName})`,
      _synced: true
    });

    // Section 35: PD ihindura pregnancy status kuri AI record
    if (data.aiId) {
      const patch = {
        pregnancyStatus: data.result === "Pregnant" ? "Confirmed" : data.result === "Not pregnant" ? "Closed" : "Inconclusive",
        pdId: id,
        pdDate: data.date,
        pdResult: data.result || "",
        expectedCalvingDate: data.expectedCalvingDate || addDays(data.date, 0),
      };
      try { await updateDoc(doc(db, "aiRecords", data.aiId), patch); } catch (e) { console.warn("AI patch:", e.message); }
    }
  };

  const addCalving = async (data) => {
    const ai = aiRecords.find(a => a.id === data.aiId);
    const animalId = ai?.animalId || data.animalId || "";
    const farmerId = ai?.farmerId || data.farmerId || "";

    if (isDemoMode) {
      const id = `CALV-LOCAL-${Date.now()}`;
      const newCalv = { ...data, id, animalId, farmerId, practitioner: currentPractitioner, _synced: false };
      setCalvingRecords(prev => [...prev, newCalv]);

      setServices(prev => [...prev, {
        id: `SVC-CALV-LOCAL-${Date.now()}`,
        farmerId,
        animalId,
        type: "Calving",
        date: data.date,
        status: "Submitted",
        practitioner: currentPractitioner,
        createdAt: today(),
        _synced: false
      }]);
      return;
    }
    const id = `CALV-${Date.now()}`;
    const svcId = genServiceId("CV");

    let evidence = [];
    if (data.image) {
      try {
        const url = await uploadToCloudinary(data.image);
        evidence.push({
          id: `EV-${Date.now()}`,
          url,
          type: "Calving Evidence",
          timestamp: today(),
          uploadedBy: currentPractitioner
        });
      } catch (e) {
        console.warn("Calving Evidence upload failed:", e.message);
      }
    }

    const cData = { ...data, id, animalId, farmerId, serviceId: svcId, practitioner: currentPractitioner, createdAt: today(), calfCount: Number(data.calfCount || 0), calfIds: [] };
    delete cData.image;

    await setDoc(doc(db, "services", svcId), {
      id: svcId, farmerId, animalId, type: "Calving",
      date: data.date, status: "Submitted", practitioner: currentPractitioner,
      evidence, deviceInfo: `${Device.deviceName} (${Device.modelName})`,
      createdAt: today(), _synced: true
    });
    await setDoc(doc(db, "calvingRecords", id), {
      ...cData,
      deviceInfo: `${Device.deviceName} (${Device.modelName})`,
      _synced: true
    });
  };

  const addCalf = async (data) => {
    const id = genAnimalId(data.farmerId, data.earTag, animals.map(a => a.id));
    const dam = animals.find(a => a.id === data.damId) || {};
    const calfData = {
      ...data,
      id,
      species: data.species || dam.species || "Inka",
      dob: data.dob || today(),
      birthSource: "Yavukiye ku rwuri (Born on farm)",
      ownershipStatus: "Uwe bwite (Owned)",
      district: dam.district || user?.district || "",
      sector: dam.sector || "",
      cell: dam.cell || "",
      village: dam.village || "",
      status: data.birthCondition === "Yapfuye (Dead)" ? "Yapfuye (Dead)" : "Muzima (Alive)",
      createdAt: today(),
      createdBy: user?.uid || "demo",
      _synced: isDemoMode ? false : true
    };

    if (isDemoMode) {
      setAnimals(prev => [...prev, calfData]);
      setCalvingRecords(prev => prev.map(c =>
        c.id === data.calvingId ? { ...c, calfIds: [...(c.calfIds || []), id] } : c
      ));
      return;
    }

    delete calfData.image;
    const svcId = genServiceId("CR");
    let evidence = [];
    if (data.image) {
      try {
        const url = await uploadToCloudinary(data.image);
        evidence.push({
          id: `EV-${Date.now()}`,
          url,
          type: "Calf Registration Photo",
          timestamp: today(),
          uploadedBy: currentPractitioner
        });
      } catch (e) {
        console.warn("Calf Evidence upload failed:", e.message);
      }
    }

    delete calfData.image;

    await setDoc(doc(db, "services", svcId), {
      id: svcId, farmerId: data.farmerId, animalId: id, type: "Calf Registration",
      date: today(), status: "Submitted", practitioner: currentPractitioner,
      evidence, deviceInfo: `${Device.deviceName} (${Device.modelName})`,
      createdAt: today(), _synced: true
    });

    const calvingRef = doc(db, "calvingRecords", data.calvingId);
    const calvingDoc = await getDoc(calvingRef);
    if (calvingDoc.exists()) {
      const currentCalves = calvingDoc.data().calfIds || [];
      await updateDoc(calvingRef, { calfIds: [...currentCalves, id] });
    }
    await setDoc(doc(db, "animals", id), {
      ...calfData,
      deviceInfo: `${Device.deviceName} (${Device.modelName})`,
      _synced: true
    });
  };

  const addEvidenceToService = async (serviceId, imageUri, type = "Evidence Photo", description = "Uploaded via Mobile") => {
    try {
      const secureUrl = await uploadToCloudinary(imageUri);
      const serviceRef = doc(db, "services", serviceId);
      const serviceDoc = await getDoc(serviceRef);
      if (serviceDoc.exists()) {
        const currentEvidence = serviceDoc.data().evidence || [];
        const newEvidence = {
          id: `EV-${Date.now()}`,
          url: secureUrl,
          type,
          description,
          timestamp: today(),
          uploadedBy: currentPractitioner || user?.email || "System"
        };
        await updateDoc(serviceRef, {
          evidence: [...currentEvidence, newEvidence],
          updatedAt: today()
        });
        return newEvidence;
      }
    } catch (error) {
      console.error("addEvidenceToService error:", error);
      throw error;
    }
  };

  const addComment = async (serviceId, text) => {
    const serviceRef = doc(db, "services", serviceId);
    const serviceDoc = await getDoc(serviceRef);
    if (serviceDoc.exists()) {
      const currentComments = serviceDoc.data().comments || [];
      await updateDoc(serviceRef, {
        comments: [...currentComments, {
          text,
          author: currentPractitioner || user?.email || "System",
          timestamp: today()
        }],
        updatedAt: today()
      });
    }
  };

  const approveUser = async (uid) => {
    await updateDoc(doc(db, "users", uid), { status: "Approved" });
    const target = (allUsers || []).find((u) => u.uid === uid);
    if (target?.role === "VSM") {
      try { await updateDoc(doc(db, "vsm_companies", uid), { status: "Approved" }); }
      catch (e) { await setDoc(doc(db, "vsm_companies", uid), { uid, name: target.name, district: target.district, sectors: target.sectors || [], status: "Approved", createdAt: today() }); }
    }
  };

  const rejectUser = async (uid, reason) => {
    await updateDoc(doc(db, "users", uid), { status: "Rejected", rejectReason: reason });
    const target = (allUsers || []).find((u) => u.uid === uid);
    if (target?.role === "VSM") {
      try { await updateDoc(doc(db, "vsm_companies", uid), { status: "Rejected" }); } catch (e) { /* ntagihari, ntagikwiye guhagarika */ }
    }
  };

  const confirmVsmSectors = async (uid, approved, reason = "") => {
    await updateDoc(doc(db, "users", uid), {
      sectorsStatus: approved ? "Approved" : "Rejected",
      sectorsRejectReason: reason
    });
  };

  const advanceService = async (id, nextStatus) => {
    const stamp = Date.now();
    await updateDoc(doc(db, "services", id), { status: nextStatus, updatedAt: today() });
    if (!isDemoMode) {
      await setDoc(doc(db, "audit_logs", `LOG-${stamp}`), {
        id: `LOG-${stamp}`, recordId: id, action: `advance-to-${nextStatus}`,
        by: user?.uid || "", byName: currentPractitioner || user?.email || "",
        at: new Date().toISOString(),
      });
    }
  };

  const returnService = async (id, reason, status) => {
    const stamp = Date.now();
    await updateDoc(doc(db, "services", id), { status, discrepancy: reason, updatedAt: today() });
    if (!isDemoMode) {
      await setDoc(doc(db, "audit_logs", `LOG-${stamp}`), {
        id: `LOG-${stamp}`, recordId: id, action: `return-${status}`,
        by: user?.uid || "", byName: currentPractitioner || user?.email || "",
        at: new Date().toISOString(), note: reason
      });
    }
  };

  const resubmitService = async (id) => {
    const stamp = Date.now();
    await updateDoc(doc(db, "services", id), { status: "Submitted", updatedAt: today(), discrepancy: null });
    if (!isDemoMode) {
      await setDoc(doc(db, "audit_logs", `LOG-${stamp}`), {
        id: `LOG-${stamp}`, recordId: id, action: "resubmit",
        by: user?.uid || "", byName: currentPractitioner || user?.email || "",
        at: new Date().toISOString(),
      });
    }
  };

  const updateCorrectiveAction = async (id, patch) => {
    if (isDemoMode) {
      setCorrectiveActions(prev => prev.map(ca => ca.id === id ? { ...ca, ...patch } : ca));
      return;
    }
    await updateDoc(doc(db, "corrective_actions", id), { ...patch, updatedAt: today() });
  };

  const value = {
    isHydrated, user, login, logout, register, isDemoMode, syncError, syncInfo, seedCloud,
    currentRole, currentDistrict, currentPractitioner, currentSector,
    farmers, animals, services, aiRecords, pdRecords, calvingRecords, correctiveActions, alerts,
    approveUser, rejectUser, confirmVsmSectors,
    advanceService, returnService, resubmitService, addEvidenceToService, addComment, enterDemo,
    addAI, addPD, addCalving, addCalf, addAnimal, addCorrectiveAction, updateCorrectiveAction,
    addFarmer: async (d) => {
      if (isDemoMode) {
        const id = `F-LOCAL-${Date.now()}`;
        const data = {
          ...d,
          id,
          status: "active",
          createdAt: today(),
          province: provinceOfDistrict(d.district),
          _synced: false
        };
        setFarmers(prev => [...prev, data]);
        return { id, duplicates: [] };
      }
      const duplicates = findPotentialDuplicateFarmers(d, farmers);

      const id = genFarmerId();
      let imageUrl = d.image;

      if (imageUrl && (imageUrl.startsWith('file://') || imageUrl.startsWith('content://'))) {
        try {
          imageUrl = await uploadToCloudinary(imageUrl);
        } catch (e) {
          console.error("Farmer image upload failed:", e);
        }
      }

      const data = {
        ...d,
        id,
        image: imageUrl,
        status: "active",
        deviceInfo: `${Device.deviceName} (${Device.modelName})`,
        createdAt: today(),
        province: provinceOfDistrict(d.district),
        _synced: !isDemoMode
      };

      await setDoc(doc(db, "farmers", id), data);
      return { id, duplicates };
    },
    addService, allUsers,
    verifyFarmer: async (farmerId, verificationData) => {
      const stamp = Date.now();
      const patch = {
        verification: {
          ...verificationData,
          verifiedAt: today(),
          verifiedBy: user?.uid || "",
          verifiedByName: currentPractitioner || user?.name || user?.email || "",
        },
        updatedAt: today(),
        _synced: !isDemoMode
      };

      if (isDemoMode) {
        setFarmers(prev => prev.map(f => f.id === farmerId ? { ...f, ...patch } : f));
        return;
      }

      await updateDoc(doc(db, "farmers", farmerId), patch);

      // Audit log for verification
      try {
        await setDoc(doc(db, "audit_logs", `LOG-VRF-${stamp}`), {
          id: `LOG-VRF-${stamp}`, recordId: farmerId, recordType: "Farmer Verification",
          action: "verify",
          by: user?.uid || "", byName: currentPractitioner || user?.email || "",
          at: new Date().toISOString(),
          details: verificationData
        });
      } catch (e) { console.warn("Audit log error:", e.message); }
    }
  };

  return <VetlinkContext.Provider value={value}>{children}</VetlinkContext.Provider>;
}

export function useVetlink() { return useContext(VetlinkContext); }
