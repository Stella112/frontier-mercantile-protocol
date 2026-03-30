'use client';

import { useState, useEffect } from 'react';
import { ConnectButton, useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { Terminal, ShieldAlert, Crosshair, CheckCircle2, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const mockBounties = [
  { id: 'CX-402', target: 'Smart Turret Sigma', location: 'System: Jita-7', reward: '0.1 SUI', status: 'OPEN', type: 'DESTRUCTION' },
  { id: 'CX-403', target: 'Gate Controller Alpha', location: 'System: Amarr-Prime', reward: '0.5 SUI', status: 'OPEN', type: 'DESTRUCTION' },
  { id: 'CX-401', target: 'Storage Array Beta', location: 'System: Dodixie', reward: '0.25 SUI', status: 'OPEN', type: 'LOGISTICS' },
  { id: 'CX-505', target: 'Drone Hive Node', location: 'System: Tama', reward: '0.15 SUI', status: 'OPEN', type: 'SABOTAGE' },
  { id: 'CX-992', target: 'Scout Ship Delta', location: 'System: Hek', reward: '0.4 SUI', status: 'OPEN', type: 'DESTRUCTION' },
  { id: 'CX-118', target: 'Comms Relay Zeta', location: 'System: Rens', reward: '0.3 SUI', status: 'OPEN', type: 'SABOTAGE' },
];

export default function Home() {
  const currentAccount = useCurrentAccount();
  const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();
  
  const [bounties, setBounties] = useState(mockBounties);
  const [selectedBounty, setSelectedBounty] = useState(mockBounties[0]);
  const [actionStatus, setActionStatus] = useState(null); // 'signing', 'verifying', 'success', 'error'
  const [activeTab, setActiveTab] = useState('ALL');

  const displayedBounties = activeTab === 'ALL' ? bounties : bounties.filter(b => b.status === 'CLAIMED');

  const handleResetData = () => {
    localStorage.removeItem('eve_fmp_bounties');
    setBounties(mockBounties);
    setSelectedBounty(mockBounties[0]);
    setActiveTab('ALL');
    window.location.reload(); 
  };

  // Sync with LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('eve_fmp_bounties');
    if (saved) {
      const parsed = JSON.parse(saved);
      setBounties(parsed);
      setSelectedBounty(parsed[0]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('eve_fmp_bounties', JSON.stringify(bounties));
  }, [bounties]);

  const handleAcceptContract = async () => {
    if (!currentAccount) return;
    
    setActionStatus('signing');
    
    try {
      // 1. Live Blockchain Escrow (Calling the deployed Move contract)
      const PACKAGE_ID = "0x387e3964d3d34a6bec9806c3fca01e2d6d429b396be69805e37aac5e9fd5c8c5";
      const tx = new Transaction();
      
      // Split 1,000 MIST for the escrow deposit demo
      const [payment] = tx.splitCoins(tx.gas, [1000]);
      
      tx.moveCall({
        target: `${PACKAGE_ID}::escrow::accept_bounty`,
        arguments: [
          tx.pure.string(selectedBounty.id),
          payment
        ],
      });

      console.log("Requesting Wallet Signature for Real Escrow Lock...");
      await signAndExecuteTransaction({
        transaction: tx,
        chain: 'sui:testnet',
      });

      // 2. EVE Frontier Node Verification Simulation
      setActionStatus('verifying');
      console.log("Transaction confirmed. Triggering EVE World API verification...");
      
      const res = await fetch('/api/eve/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          bountyId: selectedBounty.id, 
          smartAssemblyTarget: selectedBounty.target 
        })
      });

      if (!res.ok) throw new Error("EVE Node unavailable.");
      const data = await res.json();
      console.log("EVE API Response:", data);

      if (data.verified) {
        setActionStatus('success');
        setBounties(prev => prev.map(b => b.id === selectedBounty.id ? { ...b, status: 'CLAIMED' } : b));
        setSelectedBounty(prev => ({ ...prev, status: 'CLAIMED' }));
        
        // Reset status
        setTimeout(() => setActionStatus(null), 4000);
      } else {
        throw new Error("Target not destroyed.");
      }
      
    } catch (err) {
      console.error(err);
      setActionStatus('error');
      setTimeout(() => setActionStatus(null), 3000);
    }
  };

  return (
    <main className="terminal-container" style={{ margin: '2rem auto', maxWidth: '1200px', minHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      
      {/* HEADER */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex-between border-amber" 
        style={{ padding: '1rem', marginBottom: '2rem', background: 'rgba(0,0,0,0.3)', position: 'relative' }}
      >
        <div className="flex-center" style={{ gap: '1rem' }}>
          <Terminal size={32} className="flicker" />
          <div>
            <h1 className="glitch-text text-amber" data-text="FRONTIER MERCANTILE PROTOCOL" style={{ fontSize: '1.5rem', margin: 0, letterSpacing: '2px' }}>FRONTIER MERCANTILE PROTOCOL</h1>
            <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.7 }}>OBSIDIAN TERMINAL v1.0.42 // EVE FRONTIER</p>
          </div>
        </div>
        <div>
          {/* SUI CONNECT */}
          <ConnectButton className="terminal-connect-btn" style={{ background: 'transparent', color: 'var(--terminal-amber)', border: '1px solid var(--terminal-amber)', textTransform: 'uppercase', fontFamily: 'inherit' }} />
          {currentAccount && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} style={{ fontSize: '0.7rem', textAlign: 'right', marginTop: '4px', color: '#4ADE80' }}>PILOT ALIGNED</motion.div>}
        </div>
      </motion.header>

      {/* DASHBOARD GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', flex: 1 }}>
        
        {/* LEFT COLUMN: ACTIVE FEED */}
        <motion.section 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="border-amber" 
          style={{ padding: '1rem', display: 'flex', flexDirection: 'column' }}
        >
          <div className="flex-between" style={{ borderBottom: '1px solid var(--terminal-amber)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', textShadow: activeTab === 'ALL' ? '0 0 10px var(--terminal-amber)' : 'none', fontSize: '1.2rem', cursor: 'pointer', opacity: activeTab === 'ALL' ? 1 : 0.5 }} onClick={() => setActiveTab('ALL')}>
                <Activity size={18} className={activeTab === 'ALL' ? "flicker" : ""} /> OPEN BOARD
              </h2>
              <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', textShadow: activeTab === 'HISTORY' ? '0 0 10px var(--terminal-amber)' : 'none', fontSize: '1.2rem', cursor: 'pointer', opacity: activeTab === 'HISTORY' ? 1 : 0.5 }} onClick={() => setActiveTab('HISTORY')}>
                <Terminal size={18} className={activeTab === 'HISTORY' ? "flicker" : ""} /> MY HISTORY
              </h2>
            </div>
            
            {activeTab === 'HISTORY' && (
              <button 
                onClick={handleResetData}
                style={{ background: 'transparent', color: 'var(--terminal-crimson-bright)', border: '1px solid var(--terminal-crimson-bright)', fontSize: '0.7rem', padding: '2px 8px', cursor: 'pointer' }}
              >
                RESET TERMINAL
              </button>
            )}
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', paddingRight: '0.5rem' }}>
            <AnimatePresence>
              {displayedBounties.length === 0 && activeTab === 'HISTORY' && (
                <div style={{ padding: '2rem', textAlign: 'center', opacity: 0.5, fontStyle: 'italic' }}>No contracts claimed yet.</div>
              )}
              {displayedBounties.map((bounty, i) => (
                 <motion.div 
                   key={bounty.id}
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ delay: i * 0.15 }}
                   whileHover={{ scale: 1.02, x: 5, boxShadow: "inset 0 0 15px rgba(255,176,0,0.2)" }}
                   onClick={() => setSelectedBounty(bounty)}
                   style={{ 
                     padding: '1rem', 
                     border: `1px solid ${selectedBounty.id === bounty.id ? 'var(--terminal-amber)' : 'var(--terminal-amber-dim)'}`,
                     background: selectedBounty.id === bounty.id ? 'rgba(255, 176, 0, 0.15)' : 'rgba(0,0,0,0.5)',
                     cursor: 'pointer',
                     transition: 'all 0.2s',
                     opacity: bounty.status === 'CLAIMED' ? 0.3 : 1
                   }}
                 >
                   <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 'bold' }}>[{bounty.id}]</span>
                      <span style={{ color: bounty.status === 'OPEN' ? 'var(--terminal-amber)' : 'var(--terminal-crimson-bright)', textShadow: bounty.status === 'OPEN' ? '0 0 5px var(--terminal-amber)' : 'none' }}>{bounty.status}</span>
                   </div>
                   <div style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{bounty.target}</div>
                   <div className="flex-between" style={{ fontSize: '0.9rem', opacity: 0.8 }}>
                      <span>{bounty.location}</span>
                      <span className="text-amber" style={{ fontWeight: 'bold' }}>{bounty.reward}</span>
                   </div>
                 </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.section>

        {/* RIGHT COLUMN: TARGET ANALYSIS */}
        <motion.section 
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="border-amber" 
          style={{ padding: '1rem', display: 'flex', flexDirection: 'column', background: 'rgba(0,0,0,0.4)', position: 'relative', overflow: 'hidden' }}
        >
          {actionStatus === 'verifying' && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(5,6,8,0.8)', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--terminal-amber)' }}>
                <Terminal size={64} className="flicker" style={{ marginBottom: '1rem' }} />
                <h3 className="glitch-text" data-text="QUERYING WORLD API">QUERYING WORLD API</h3>
                <p style={{ marginTop: '1rem', fontStyle: 'italic', opacity: 0.7 }}>Awaiting Smart Assembly state proof...</p>
             </motion.div>
          )}

          <h2 style={{ borderBottom: '1px solid var(--terminal-amber)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Crosshair size={18} /> TARGET ANALYSIS
          </h2>
          
          <AnimatePresence mode="wait">
            {selectedBounty && (
              <motion.div 
                key={selectedBounty.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ 
                    height: '220px', 
                    border: '1px solid var(--terminal-amber-dim)', 
                    marginBottom: '1rem', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    background: 'repeating-linear-gradient(0deg, transparent, transparent 19px, rgba(255,176,0,0.1) 20px), repeating-linear-gradient(90deg, transparent, transparent 19px, rgba(255,176,0,0.1) 20px)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    {/* Mock Wireframe */}
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                      style={{ position: 'relative', width: '130px', height: '130px', border: '2px solid var(--terminal-crimson-bright)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px var(--terminal-crimson-bright)' }}
                    >
                       <div className="flicker" style={{ width: '10px', height: '10px', background: 'var(--terminal-crimson-bright)', borderRadius: '50%' }}></div>
                       <Crosshair size={180} style={{ position: 'absolute', color: 'rgba(255,51,51,0.3)' }} />
                    </motion.div>
                </div>

                <div style={{ marginBottom: '1rem', padding: '1rem', border: '1px dashed var(--terminal-amber-dim)', background: 'rgba(0,0,0,0.3)' }}>
                  <div style={{ marginBottom: '0.5rem' }}><strong>IDENTIFIER:</strong> {selectedBounty.id}</div>
                  <div style={{ marginBottom: '0.5rem' }}><strong>TYPE:</strong> {selectedBounty.type}</div>
                  <motion.div animate={{ color: ['#8B0000', '#FF3333', '#8B0000'] }} transition={{ duration: 2, repeat: Infinity }} style={{ marginBottom: '0.5rem' }}><strong>TARGET:</strong> {selectedBounty.target}</motion.div>
                  <div style={{ marginBottom: '0.5rem' }}><strong>SECTOR:</strong> {selectedBounty.location}</div>
                  <div style={{ marginBottom: '0.5rem', color: '#4ADE80' }}><strong>ESCROW:</strong> {selectedBounty.reward} (SUI)</div>
                </div>

                <div style={{ marginTop: 'auto' }}>
                  {!currentAccount ? (
                    <div style={{ padding: '1rem', border: '1px solid var(--terminal-amber-dim)', textAlign: 'center', opacity: 0.7 }}>
                      AUTH REQUIRED TO ACCEPT CONTRACT
                    </div>
                  ) : selectedBounty.status === 'CLAIMED' ? (
                     <div style={{ padding: '1rem', border: '1px solid var(--terminal-amber-dim)', textAlign: 'center', color: '#555' }}>
                       <CheckCircle2 size={16} style={{ display: 'inline', marginRight: '6px' }} />
                       CONTRACT ALREADY CLAIMED
                     </div>
                  ) : (
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={actionStatus === 'error' ? '' : 'danger'} 
                      style={{ width: '100%', padding: '1rem', fontSize: '1.2rem', fontWeight: 'bold', borderStyle: actionStatus ? 'dashed' : 'solid' }}
                      onClick={handleAcceptContract}
                      disabled={!!actionStatus}
                    >
                      {actionStatus === 'signing' ? 'SIGNING ESCROW DEPOSIT IN WALLET...' : 
                       actionStatus === 'verifying' ? 'VERIFYING...' : 
                       actionStatus === 'success' ? 'BOUNTY DISBURSED!' : 
                       actionStatus === 'error' ? 'TRANSACTION FAILED' :
                       'ACCEPT KILL CONTRACT'}
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>

      </div>
    </main>
  );
}
