import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'auth/auth_controller.dart';
import 'auth/login_screen.dart';
import 'home/home_shell.dart';
import 'screens/app_screens.dart';

final appRouterProvider = Provider<GoRouter>((ref) {
  final auth = ref.watch(authControllerProvider);
  final router = GoRouter(
    initialLocation: '/dashboard',
    redirect: (context, state) {
      final path = state.uri.path;
      final publicRoute =
          path == '/login' || path == '/register' || path == '/splash';
      if (auth.status == AuthStatus.loading) {
        return path == '/splash' ? null : '/splash';
      }
      if (auth.status == AuthStatus.signedOut) {
        return publicRoute ? null : '/login';
      }
      if (path == '/login' || path == '/register' || path == '/splash') {
        return '/dashboard';
      }
      if (path.startsWith('/admin') && !_hasRole(auth.user, 'admin')) {
        return '/forbidden';
      }
      final canLearn =
          _hasRole(auth.user, 'learner') || _hasRole(auth.user, 'admin');
      final learnerRoutes =
          path.startsWith('/stories/generate') ||
          path.startsWith('/stories/generating') ||
          path == '/library' ||
          path.startsWith('/library/') ||
          path == '/profile/edit' ||
          path == '/settings' ||
          path == '/notifications' ||
          path == '/activity' ||
          (path.startsWith('/stories/') &&
              (path.endsWith('/quiz') || path.endsWith('/result')));
      if (learnerRoutes && !canLearn) return '/forbidden';
      if (path == '/forbidden' && _hasRole(auth.user, 'admin')) {
        return '/dashboard';
      }
      return null;
    },
    routes: [
      GoRoute(
        path: '/splash',
        builder: (context, state) => const _SplashScreen(),
      ),
      GoRoute(path: '/login', builder: (context, state) => const LoginScreen()),
      GoRoute(
        path: '/register',
        builder: (context, state) =>
            const LoginScreen(initiallyRegistering: true),
      ),
      GoRoute(
        path: '/forbidden',
        builder: (context, state) => const _ForbiddenScreen(),
      ),
      ShellRoute(
        builder: (context, state, child) => HomeShell(child: child),
        routes: [
          GoRoute(
            path: '/dashboard',
            builder: (context, state) => const DashboardScreen(),
          ),
          GoRoute(
            path: '/stories/generate',
            builder: (context, state) => const StoryGeneratorScreen(),
          ),
          GoRoute(
            path: '/stories/generating',
            builder: (context, state) =>
                StoryGeneratingScreen(request: _mapOrEmpty(state.extra)),
          ),
          GoRoute(
            path: '/stories/:id/read',
            builder: (context, state) => StoryReaderScreen(
              storyId: state.pathParameters['id']!,
              story: _mapOrNull(state.extra),
            ),
          ),
          GoRoute(
            path: '/stories/:id/quiz',
            builder: (context, state) => StoryQuizScreen(
              storyId: state.pathParameters['id']!,
              story: _mapOrNull(state.extra),
            ),
          ),
          GoRoute(
            path: '/stories/:id/result',
            builder: (context, state) => QuizResultScreen(
              storyId: state.pathParameters['id']!,
              result: _mapOrEmpty(state.extra),
            ),
          ),
          GoRoute(
            path: '/library',
            builder: (context, state) => const LibraryScreen(),
          ),
          GoRoute(
            path: '/library/search',
            builder: (context, state) => const LibrarySearchScreen(),
          ),
          GoRoute(
            path: '/library/:id',
            builder: (context, state) => StoryDetailScreen(
              storyId: state.pathParameters['id']!,
              story: _mapOrNull(state.extra),
            ),
          ),
          GoRoute(
            path: '/explore',
            builder: (context, state) => const ExploreScreen(),
          ),
          GoRoute(
            path: '/explore/:id',
            builder: (context, state) => CommunityStoryScreen(
              storyId: state.pathParameters['id']!,
              story: _mapOrNull(state.extra),
            ),
          ),
          GoRoute(
            path: '/leaderboard',
            builder: (context, state) => const LeaderboardScreen(),
          ),
          GoRoute(
            path: '/profile',
            builder: (context, state) => const ProfileScreen(),
          ),
          GoRoute(
            path: '/profile/edit',
            builder: (context, state) => const EditProfileScreen(),
          ),
          GoRoute(
            path: '/settings',
            builder: (context, state) => const SettingsScreen(),
          ),
          GoRoute(
            path: '/notifications',
            builder: (context, state) => const NotificationsScreen(),
          ),
          GoRoute(
            path: '/activity',
            builder: (context, state) => const ActivityReportScreen(),
          ),
          GoRoute(
            path: '/admin/users',
            builder: (context, state) => const AdminUsersScreen(),
          ),
          GoRoute(
            path: '/admin/users/:id/roles',
            builder: (context, state) => AdminUserRolesScreen(
              userId: state.pathParameters['id']!,
              user: _mapOrNull(state.extra),
            ),
          ),
        ],
      ),
    ],
  );
  ref.onDispose(router.dispose);
  return router;
});

bool _hasRole(Map<String, dynamic>? user, String role) {
  final roles = user?['roles'];
  return roles is List && roles.contains(role);
}

Map<String, dynamic> _mapOrEmpty(Object? value) =>
    _mapOrNull(value) ?? <String, dynamic>{};

Map<String, dynamic>? _mapOrNull(Object? value) {
  if (value is Map<String, dynamic>) return value;
  if (value is Map) return Map<String, dynamic>.from(value);
  return null;
}

class _SplashScreen extends StatelessWidget {
  const _SplashScreen();
  @override
  Widget build(BuildContext context) =>
      const Scaffold(body: Center(child: CircularProgressIndicator()));
}

class _ForbiddenScreen extends StatelessWidget {
  const _ForbiddenScreen();
  @override
  Widget build(BuildContext context) => Scaffold(
    body: Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(Icons.lock_outline, size: 48),
          const SizedBox(height: 12),
          const Text('Bu bölüme erişim izniniz yok.'),
          const SizedBox(height: 12),
          FilledButton(
            onPressed: () => context.go('/dashboard'),
            child: const Text('Ana sayfaya dön'),
          ),
        ],
      ),
    ),
  );
}
