import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { useAuthStore } from '../../stores/authStore';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { useState } from 'react';

export default function Dashboard() {
    const { logout, user } = useAuthStore();
    const router = useRouter();

    const fetchProjects = async () => {
        const { data } = await api.get('/projects');
        return data;
    };

    const { data: projects, isLoading, refetch } = useQuery({
        queryKey: ['projects'],
        queryFn: fetchProjects
    });

    const handleLogout = () => {
        logout();
        router.replace('/(auth)/login');
    };

    return (
        <View className="flex-1 bg-brand-dark">
            <View className="p-6 pt-12 pb-4 bg-brand-black border-b border-white/10">
                <View className="flex-row justify-between items-center mb-4">
                    <View>
                        <Text className="text-brand-text text-2xl font-bold">Field Notes</Text>
                        <Text className="text-brand-textDim">{user?.name}</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} className="bg-brand-surface p-2 rounded-lg">
                        <Text className="text-brand-textDim text-xs">LOGOUT</Text>
                    </TouchableOpacity>
                </View>

                {/* Primary Action */}
                <TouchableOpacity 
                    onPress={() => router.push('/(app)/capture')}
                    className="bg-brand-indigo p-6 rounded-2xl flex-row items-center justify-center shadow-lg shadow-indigo-500/30"
                >
                    <Text className="text-white text-xl font-bold">Start New Session +</Text>
                </TouchableOpacity>
            </View>

            <ScrollView 
                className="flex-1 p-6"
                refreshControl={
                    <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor="#fff" />
                }
            >
                <Text className="text-brand-text text-lg font-bold mb-4">Recent Projects</Text>
                
                {isLoading ? (
                    <Text className="text-brand-textDim">Loading projects...</Text>
                ) : projects?.length === 0 ? (
                     <View className="bg-brand-surface p-6 rounded-xl border border-white/5 items-center">
                        <Text className="text-brand-textDim text-center">No projects assigned.</Text>
                     </View>
                ) : (
                    projects?.map((project: any) => (
                        <TouchableOpacity 
                            key={project._id}
                            className="bg-brand-surface p-4 rounded-xl border border-white/5 mb-3"
                            onPress={() => router.push(`/(app)/project/${project._id}`)}
                        >
                            <Text className="text-brand-text font-semibold text-lg">{project.name}</Text>
                            <Text className="text-brand-textDim text-sm">{project.location}</Text>
                            <View className="flex-row mt-2">
                                <Text className={`text-xs px-2 py-1 rounded bg-white/10 ${project.status === 'Active' ? 'text-brand-emerald' : 'text-brand-textDim'}`}>
                                    {project.status}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>
        </View>
    );
}
