import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../auth/auth_controller.dart';
import '../screens/shared.dart';

class HomeShell extends ConsumerWidget {
  const HomeShell({required this.child, super.key});

  final Widget child;

  static const _learnerDestinations = [
    (
      path: '/dashboard',
      label: 'Ana Sayfa',
      icon: Icons.home_outlined,
      selected: Icons.home_rounded,
    ),
    (
      path: '/stories/generate',
      label: 'Hikâye Üret',
      icon: Icons.auto_awesome_outlined,
      selected: Icons.auto_awesome,
    ),
    (
      path: '/library',
      label: 'Kitaplık',
      icon: Icons.bookmarks_outlined,
      selected: Icons.bookmarks_rounded,
    ),
    (
      path: '/explore',
      label: 'Keşfet',
      icon: Icons.explore_outlined,
      selected: Icons.explore_rounded,
    ),
    (
      path: '/profile',
      label: 'Profil',
      icon: Icons.person_outline_rounded,
      selected: Icons.person_rounded,
    ),
  ];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(authControllerProvider).user;
    final destinations = hasAnyRole(user, {'learner', 'admin'})
        ? _learnerDestinations
        : [
            _learnerDestinations[0],
            _learnerDestinations[3],
            _learnerDestinations[4],
          ];
    final path = GoRouterState.of(context).uri.path;
    final selected = destinations.indexWhere(
      (destination) =>
          path == destination.path || path.startsWith('${destination.path}/'),
    );
    return Scaffold(
      body: SafeArea(child: child),
      bottomNavigationBar: NavigationBar(
        selectedIndex: selected < 0 ? 0 : selected,
        onDestinationSelected: (index) => context.go(destinations[index].path),
        destinations: [
          for (final item in destinations)
            NavigationDestination(
              icon: Icon(item.icon),
              selectedIcon: Icon(item.selected),
              label: item.label,
            ),
        ],
      ),
    );
  }
}
