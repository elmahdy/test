import React, { useState } from 'react';
import Sidebar from './common/Sidebar';
import Header from './common/Header';
import UsersList from './users/UsersList';
import GroupsList from './groups/GroupsList';
import { Users, Shield, Server, Activity } from 'lucide-react';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('users');

  const renderContent = () => {
    switch (activeTab) {
      case 'users':
        return <UsersList />;
      case 'groups':
        return <GroupsList />;
      case 'shares':
        return <SharesManagement />;
      case 'drives':
        return <DrivesManagement />;
      case 'activity':
        return <ActivityLog />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      default:
        return <DashboardHome />;
    }
  };

  return (
    <div className="h-screen bg-gray-50 dark:bg-gray-800 flex overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 flex-shrink-0">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header activeTab={activeTab} />
        
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

// Placeholder components for other sections
const DashboardHome = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard 
        title="Utilisateurs Actifs" 
        value="1,234" 
        icon={Users}
        color="blue"
      />
      <StatCard 
        title="Groupes de Sécurité" 
        value="89" 
        icon={Shield}
        color="green"
      />
      <StatCard 
        title="Dossiers Partagés" 
        value="156" 
        icon={Server}
        color="purple"
      />
      <StatCard 
        title="Connexions Aujourd'hui" 
        value="342" 
        icon={Activity}
        color="yellow"
      />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Activité Récente
        </h3>
        <div className="space-y-3">
          <ActivityItem text="Utilisateur john.doe créé" time="il y a 5 minutes" />
          <ActivityItem text="Groupe Marketing modifié" time="il y a 15 minutes" />
          <ActivityItem text="Mot de passe réinitialisé pour jane.smith" time="il y a 1 heure" />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Alertes Système
        </h3>
        <div className="space-y-3">
          <AlertItem type="warning" text="3 comptes expirés nécessitent attention" />
          <AlertItem type="info" text="Sauvegarde AD programmée pour ce soir" />
          <AlertItem type="success" text="Synchronisation AD réussie" />
        </div>
      </div>
    </div>
  </div>
);

const StatCard = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20',
    green: 'text-green-600 bg-green-100 dark:bg-green-900/20',
    purple: 'text-purple-600 bg-purple-100 dark:bg-purple-900/20',
    yellow: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20'
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center">
        <div className={`flex-shrink-0 w-12 h-12 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="ml-4">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">{title}</div>
        </div>
      </div>
    </div>
  );
};

const ActivityItem = ({ text, time }) => (
  <div className="flex items-center justify-between py-2">
    <span className="text-sm text-gray-600 dark:text-gray-400">{text}</span>
    <span className="text-xs text-gray-500 dark:text-gray-500">{time}</span>
  </div>
);

const AlertItem = ({ type, text }) => {
  const typeClasses = {
    warning: 'text-yellow-800 dark:text-yellow-200 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
    info: 'text-blue-800 dark:text-blue-200 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
    success: 'text-green-800 dark:text-green-200 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
  };

  return (
    <div className={`p-3 rounded-lg border text-sm ${typeClasses[type]}`}>
      {text}
    </div>
  );
};

// Placeholder components for other tabs
const SharesManagement = () => (
  <div className="text-center py-12">
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
      Gestion des Dossiers Partagés
    </h3>
    <p className="text-gray-500 dark:text-gray-400">
      Cette fonctionnalité sera disponible prochainement.
    </p>
  </div>
);

const DrivesManagement = () => (
  <div className="text-center py-12">
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
      Gestion des Lecteurs Réseau
    </h3>
    <p className="text-gray-500 dark:text-gray-400">
      Cette fonctionnalité sera disponible prochainement.
    </p>
  </div>
);

const ActivityLog = () => (
  <div className="text-center py-12">
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
      Journal d'Activité
    </h3>
    <p className="text-gray-500 dark:text-gray-400">
      Cette fonctionnalité sera disponible prochainement.
    </p>
  </div>
);

const Reports = () => (
  <div className="text-center py-12">
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
      Rapports et Exports
    </h3>
    <p className="text-gray-500 dark:text-gray-400">
      Cette fonctionnalité sera disponible prochainement.
    </p>
  </div>
);

const Settings = () => (
  <div className="text-center py-12">
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
      Paramètres et Configuration
    </h3>
    <p className="text-gray-500 dark:text-gray-400">
      Cette fonctionnalité sera disponible prochainement.
    </p>
  </div>
);

export default Dashboard;