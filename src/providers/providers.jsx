import { NuqsAdapter } from 'nuqs/adapters/tanstack-router';
import { createProviders } from '@/helpers/providers';
import { QueryProvider } from './query-provider';
import { DeviceProvider } from './device-provider';
import { ToastProvider } from './toast-provider';

export const Providers = createProviders([[QueryProvider], [NuqsAdapter], [DeviceProvider], [ToastProvider]]);
