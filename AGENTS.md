# Architecture rules

- Load the delivery schedule lazily behind a local error boundary so a delivery-module failure cannot prevent the rest of the application from mounting; preserve its named export when adapting it for React.lazy.
- Installed PWAs update in place: the SW wrapper calls registration.update() on foreground and every 30 min and offers a one-tap reload on controllerchange; never require users to reinstall to get new versions.
