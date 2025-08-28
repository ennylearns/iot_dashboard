import React, { useState } from 'react';
import { Switch } from '@headlessui/react';
import {
  LightBulbIcon,
  PowerIcon,
  ChartBarIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline';
import { devicesAPI } from '../services/api';

const DeviceCard = ({ device, onUpdate, onShowChart }) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const getDeviceIcon = (deviceType) => {
    switch (deviceType) {
      case 'light':
        return LightBulbIcon;
      case 'plug':
        return PowerIcon;
      case 'sensor':
        return CpuChipIcon;
      default:
        return PowerIcon;
    }
  };

  const handleToggle = async () => {
    if (isUpdating) return;
    
    setIsUpdating(true);
    try {
      await devicesAPI.toggleDevice(device.id);
      onUpdate();
    } catch (error) {
      console.error('Toggle error:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleBrightnessChange = async (brightness) => {
    try {
      await devicesAPI.setBrightness(device.id, brightness);
      onUpdate();
    } catch (error) {
      console.error('Brightness error:', error);
    }
  };

  const Icon = getDeviceIcon(device.device_type);

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <Icon className={`h-6 w-6 ${device.is_active ? 'text-primary-500' : 'text-gray-500'}`} />
          <h3 className="text-lg font-semibold text-white">{device.name}</h3>
        </div>
        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
          device.is_active 
            ? 'bg-success-500/20 text-success-400' 
            : 'bg-gray-600/20 text-gray-400'
        }`}>
          {device.is_active ? 'Active' : 'Inactive'}
        </div>
      </div>

      {/* Device Controls */}
      <div className="space-y-4">
        {device.device_type === 'light' && (
          <>
            {/* Light Switch */}
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Power</span>
              <Switch
                checked={device.device_data?.is_on || false}
                onChange={handleToggle}
                disabled={isUpdating || !device.is_active}
                className={`${
                  device.device_data?.is_on ? 'bg-primary-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50`}
              >
                <span className="sr-only">Toggle light</span>
                <span
                  className={`${
                    device.device_data?.is_on ? 'translate-x-6' : 'translate-x-1'
                  } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                />
              </Switch>
            </div>

            {/* Brightness Slider */}
            {device.device_data?.is_on && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Brightness</span>
                  <span className="text-white font-medium">{device.device_data?.brightness || 0}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={device.device_data?.brightness || 0}
                  onChange={(e) => handleBrightnessChange(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                  disabled={!device.is_active}
                />
              </div>
            )}
          </>
        )}

        {device.device_type === 'plug' && (
          <div className="flex items-center justify-between">
            <span className="text-gray-300">Power</span>
            <Switch
              checked={device.device_data?.is_on || false}
              onChange={handleToggle}
              disabled={isUpdating || !device.is_active}
              className={`${
                device.device_data?.is_on ? 'bg-primary-600' : 'bg-gray-600'
              } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50`}
            >
              <span className="sr-only">Toggle plug</span>
              <span
                className={`${
                  device.device_data?.is_on ? 'translate-x-6' : 'translate-x-1'
                } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
              />
            </Switch>
          </div>
        )}

        {device.device_type === 'sensor' && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-700 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-white">
                  {device.device_data?.temperature || '--'}°
                </div>
                <div className="text-sm text-gray-400">Temperature</div>
              </div>
              <div className="bg-gray-700 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-white">
                  {device.device_data?.humidity || '--'}%
                </div>
                <div className="text-sm text-gray-400">Humidity</div>
              </div>
            </div>
            
            <button
              onClick={() => onShowChart(device)}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors duration-200"
            >
              <ChartBarIcon className="h-4 w-4" />
              <span>View History</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default DeviceCard;