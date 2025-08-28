import React, { useState, useEffect } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import Navbar from '../components/Navbar';
import DeviceCard from '../components/DeviceCard';
import AddDeviceModal from '../components/AddDeviceModal';
import SensorChartModal from '../components/SensorChartModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { devicesAPI } from '../services/api';

const DashboardPage = () => {
  const [devices, setDevices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSensor, setSelectedSensor] = useState(null);
  const [showChartModal, setShowChartModal] = useState(false);

  useEffect(() => {
    fetchDevices();
    
    // Set up auto-refresh every 5 seconds
    const interval = setInterval(fetchDevices, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchDevices = async () => {
    try {
      const data = await devicesAPI.getDevices();
      setDevices(data);
    } catch (error) {
      console.error('Fetch devices error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddDevice = async (name, deviceType) => {
    try {
      await devicesAPI.createDevice(name, deviceType);
      fetchDevices();
    } catch (error) {
      console.error('Add device error:', error);
      throw error;
    }
  };

  const handleShowChart = (device) => {
    setSelectedSensor(device);
    setShowChartModal(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar />
      
      {/* Main Content */}
      <main className="p-6">
        {devices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-4">
                No devices registered
              </h2>
              <p className="text-gray-400 mb-8">
                Add your first IoT device to get started with monitoring and control.
              </p>
              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors duration-200"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Device
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Devices Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {devices.map((device) => (
                <DeviceCard
                  key={device.id}
                  device={device}
                  onUpdate={fetchDevices}
                  onShowChart={handleShowChart}
                />
              ))}
            </div>
          </>
        )}
      </main>

      {/* Floating Add Button */}
      {devices.length > 0 && (
        <button
          onClick={() => setShowAddModal(true)}
          className="fixed bottom-8 right-8 w-14 h-14 bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
        >
          <PlusIcon className="h-6 w-6 group-hover:scale-110 transition-transform" />
        </button>
      )}

      {/* Modals */}
      <AddDeviceModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddDevice}
      />

      <SensorChartModal
        isOpen={showChartModal}
        onClose={() => setShowChartModal(false)}
        device={selectedSensor}
      />
    </div>
  );
};

export default DashboardPage;