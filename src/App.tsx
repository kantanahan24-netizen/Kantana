/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { Transaction, FarmSettings, TransactionType } from './types';
import {
  subscribeToAuth,
  subscribeToTransactions,
  subscribeToSettings,
  addTransactionToDb,
  deleteTransactionFromDb,
  updateFarmSettings,
  seedSampleDataIfEmpty
} from './firebase';
import { Header } from './components/Header';
import { BottomNavBar } from './components/BottomNavBar';
import { DashboardView } from './components/DashboardView';
import { TransactionsView } from './components/TransactionsView';
import { AddTransactionView } from './components/AddTransactionView';
import { ReportsView } from './components/ReportsView';
import { AuthModal } from './components/AuthModal';
import { INITIAL_DEMO_TRANSACTIONS } from './constants/categories';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'home' | 'history' | 'add' | 'reports'>('home');
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    // Initial local cache while Firestore loads
    return INITIAL_DEMO_TRANSACTIONS.map((item, index) => ({
      ...item,
      id: `init-${index}`,
      createdAt: new Date().toISOString(),
      userId: 'system'
    }));
  });
  const [settings, setSettings] = useState<FarmSettings>({
    farmName: 'บริษัท ไก่นำโชค จำกัด',
    monthlySavingsGoal: 50000
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isFirebaseSyncing, setIsFirebaseSyncing] = useState<boolean>(true);

  // 1. Listen to Firebase Auth
  useEffect(() => {
    const unsubscribeAuth = subscribeToAuth((currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribeAuth();
  }, []);

  // 2. Listen to Firestore Transactions & Settings
  useEffect(() => {
    setIsFirebaseSyncing(true);

    const unsubscribeTransactions = subscribeToTransactions(
      (items) => {
        if (items.length > 0) {
          setTransactions(items);
        } else {
          // If empty in cloud, try seeding demo data
          seedSampleDataIfEmpty(user);
        }
        setIsFirebaseSyncing(false);
      },
      (err) => {
        console.warn('Firestore connection notice:', err);
        setIsFirebaseSyncing(false);
      }
    );

    const unsubscribeSettings = subscribeToSettings((newSettings) => {
      setSettings(newSettings);
    });

    return () => {
      unsubscribeTransactions();
      unsubscribeSettings();
    };
  }, [user]);

  // Handlers
  const handleAddTransaction = async (data: {
    type: TransactionType;
    amount: number;
    date: string;
    category: string;
    categoryName?: string;
    note?: string;
    supplierOrCustomer?: string;
  }) => {
    try {
      setIsFirebaseSyncing(true);
      await addTransactionToDb(data, user);
    } catch (err) {
      console.error('Failed to add transaction:', err);
      // Fallback local addition if network issue
      const localItem: Transaction = {
        id: `local-${Date.now()}`,
        ...data,
        createdAt: new Date().toISOString(),
        userId: user?.uid || 'local'
      };
      setTransactions((prev) => [localItem, ...prev]);
    } finally {
      setIsFirebaseSyncing(false);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      setIsFirebaseSyncing(true);
      await deleteTransactionFromDb(id);
    } catch (err) {
      console.error('Failed to delete transaction:', err);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } finally {
      setIsFirebaseSyncing(false);
    }
  };

  const handleUpdateGoal = async (newGoal: number) => {
    try {
      await updateFarmSettings({ monthlySavingsGoal: newGoal });
      setSettings((prev) => ({ ...prev, monthlySavingsGoal: newGoal }));
    } catch (err) {
      console.error('Failed to update goal:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#1a1c1c] pb-24 md:pb-12 flex flex-col selection:bg-[#d32f2f] selection:text-white">
      {/* Top App Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        isFirebaseSyncing={isFirebaseSyncing}
      />

      {/* Main Tab Content */}
      <div className="flex-grow">
        {currentTab === 'home' && (
          <DashboardView
            transactions={transactions}
            settings={settings}
            user={user}
            onNavigateTab={setCurrentTab}
            onUpdateGoal={handleUpdateGoal}
          />
        )}

        {currentTab === 'history' && (
          <TransactionsView
            transactions={transactions}
            onDeleteTransaction={handleDeleteTransaction}
            onNavigateAdd={() => setCurrentTab('add')}
          />
        )}

        {currentTab === 'add' && (
          <AddTransactionView
            user={user}
            onAddTransaction={handleAddTransaction}
            onSuccessNavigate={() => setCurrentTab('home')}
          />
        )}

        {currentTab === 'reports' && (
          <ReportsView
            transactions={transactions}
            settings={settings}
          />
        )}
      </div>

      {/* Bottom Navigation for Mobile */}
      <BottomNavBar currentTab={currentTab} onSelectTab={setCurrentTab} />

      {/* Auth & Cloud Synchronization Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        user={user}
        totalTransactionsCount={transactions.length}
      />
    </div>
  );
}
