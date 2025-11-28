import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import Header from '../Layout/Header';
import DriverProfile from './DriverProfile';
import AvailableRequests from './AvailableRequests';
import MyOffers from './MyOffers';
import VehicleSettings from './VehicleSettings';
import { User, Car, Euro, Trophy, Settings, AlertCircle, Clock, CheckCircle } from 'lucide-react';

const DriverDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'requests' | 'offers' | 'settings'>('requests');
  const [stats, setStats] = useState({
    activeOffers: 0,
    wonAuctions: 0,
    totalEarnings: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);

  const isBlocked = (user as any)?.isBlocked;
  const isApproved = (user as any)?.isActive;

  useEffect(() => {
    if (user?.role === 'driver') {
      fetchStats();

      const offersSubscription = supabase
        .channel('driver-stats-offers')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'offers',
            filter: `driver_id=eq.${user.id}`
          },
          () => {
            fetchStats();
          }
        )
        .subscribe();

      return () => {
        offersSubscription.unsubscribe();
      };
    }
  }, [user]);

  const fetchStats = async () => {
    if (!user?.id) return;

    try {
      const { data: offers, error } = await supabase
        .from('offers')
        .select('id, status, price')
        .eq('driver_id', user.id);

      if (error) throw error;

      if (offers) {
        const activeOffers = offers.filter(o => o.status === 'pending').length;
        const wonAuctions = offers.filter(o => o.status === 'accepted').length;
        const totalEarnings = offers
          .filter(o => o.status === 'accepted')
          .reduce((sum, offer) => sum + (parseFloat(offer.price.toString()) * 0.8), 0);

        setStats({
          activeOffers,
          wonAuctions,
          totalEarnings: Math.round(totalEarnings * 100) / 100
        });
      }
    } catch (error) {
      console.error('Error fetching driver stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onSettingsClick={() => setActiveTab('settings')} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Pending Approval Banner */}
        {!isApproved && !isBlocked && (
          <div className="mb-6 bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
            <div className="flex items-start">
              <Clock className="w-5 h-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-yellow-800 font-semibold mb-1">Pending Admin Approval</h3>
                <p className="text-yellow-700 text-sm">
                  Your driver account registration is pending approval from an administrator. Once approved, you will be able to:
                </p>
                <ul className="text-yellow-700 text-sm mt-2 ml-4 list-disc space-y-1">
                  <li>Add your vehicles to the platform</li>
                  <li>Submit offers on transfer requests</li>
                  <li>Start earning with your transfers</li>
                </ul>
                <p className="text-yellow-700 text-sm mt-3">
                  Please wait for admin approval. You will be notified once your account is activated.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Blocked Status Banner */}
        {isBlocked && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-red-800 font-semibold mb-1">Account Blocked</h3>
                <p className="text-red-700 text-sm">
                  Your account has been blocked by an administrator. You can view transfer requests but cannot submit new offers.
                  Please contact support for more information.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Driver Dashboard</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-2">Find transfer requests and submit competitive offers</p>
            </div>

            {/* Driver Status Badge */}
            <div className="flex-shrink-0">
              {isBlocked ? (
                <div className="inline-flex items-center space-x-2 px-4 py-2 bg-red-100 border border-red-300 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <div>
                    <div className="text-xs font-medium text-red-900 uppercase tracking-wide">Account Status</div>
                    <div className="text-sm font-semibold text-red-700">Banned</div>
                  </div>
                </div>
              ) : !isApproved ? (
                <div className="inline-flex items-center space-x-2 px-4 py-2 bg-yellow-100 border border-yellow-300 rounded-lg">
                  <Clock className="w-5 h-5 text-yellow-600" />
                  <div>
                    <div className="text-xs font-medium text-yellow-900 uppercase tracking-wide">Account Status</div>
                    <div className="text-sm font-semibold text-yellow-700">Pending Approval</div>
                  </div>
                </div>
              ) : (
                <div className="inline-flex items-center space-x-2 px-4 py-2 bg-green-100 border border-green-300 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="text-xs font-medium text-green-900 uppercase tracking-wide">Account Status</div>
                    <div className="text-sm font-semibold text-green-700">Approved</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200 hover:border-green-300 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Active Offers</h3>
                {loadingStats ? (
                  <div className="h-7 w-12 bg-gray-100 animate-pulse rounded"></div>
                ) : (
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stats.activeOffers}</p>
                )}
                <p className="text-xs text-gray-400 mt-0.5 truncate">Pending responses</p>
              </div>
              <div className="bg-gray-50 rounded-full p-2.5 flex-shrink-0 ml-3 border border-gray-200">
                <Euro className="w-6 h-6 sm:w-7 sm:h-7 text-gray-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Won Auctions</h3>
                {loadingStats ? (
                  <div className="h-7 w-12 bg-gray-100 animate-pulse rounded"></div>
                ) : (
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stats.wonAuctions}</p>
                )}
                <p className="text-xs text-gray-400 mt-0.5 truncate">Successfully won</p>
              </div>
              <div className="bg-gray-50 rounded-full p-2.5 flex-shrink-0 ml-3 border border-gray-200">
                <Trophy className="w-6 h-6 sm:w-7 sm:h-7 text-gray-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200 hover:border-gray-400 hover:shadow-md transition-all duration-200 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Total Earnings</h3>
                {loadingStats ? (
                  <div className="h-7 w-20 bg-gray-100 animate-pulse rounded"></div>
                ) : (
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">€{stats.totalEarnings.toFixed(2)}</p>
                )}
                <p className="text-xs text-gray-400 mt-0.5 truncate">80% of gross earnings</p>
              </div>
              <div className="bg-gray-50 rounded-full p-2.5 flex-shrink-0 ml-3 border border-gray-200">
                <Car className="w-6 h-6 sm:w-7 sm:h-7 text-gray-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6 sm:mb-8">
          <nav className="flex space-x-4 sm:space-x-8 px-4 sm:px-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('requests')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === 'requests'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-1 sm:space-x-2">
                <Car className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Available Requests</span>
                <span className="sm:hidden">Requests</span>
              </div>
            </button>
            
            <button
              onClick={() => setActiveTab('offers')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === 'offers'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-1 sm:space-x-2">
                <Euro className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>My Offers</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === 'settings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-1 sm:space-x-2">
                <Settings className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Settings</span>
              </div>
            </button>

          </nav>
        </div>

        {/* Content */}
        <div>
          {activeTab === 'requests' && <AvailableRequests isBlocked={isBlocked || !isApproved} />}
          {activeTab === 'offers' && <MyOffers key={activeTab} />}
          {activeTab === 'settings' && <VehicleSettings isApproved={isApproved} />}
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;